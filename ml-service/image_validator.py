"""
Module de validation d'images pour détecter les images non-skin
Implémente plusieurs techniques de validation :
1. Seuil de confiance minimum
2. Détection de cohérence entre modèles
3. Analyse des couleurs dominantes (tons chair)
4. Détection d'artefacts non-médicaux
"""

import numpy as np
from PIL import Image
import colorsys


class ImageValidator:
    """Validateur d'images pour détecter les images non-skin"""
    
    # Seuils de validation
    MIN_CONFIDENCE = 0.50  # 50% minimum
    MAX_MODEL_DISAGREEMENT = 0.30  # 30% différence max entre modèles
    MIN_SKIN_TONE_PERCENTAGE = 0.15  # 15% de l'image doit être tons chair
    
    # Plages de couleurs pour tons chair (HSV)
    SKIN_TONE_RANGES = [
        # Peaux claires
        {'h_min': 0, 'h_max': 50, 's_min': 0.1, 's_max': 0.68, 'v_min': 0.35, 'v_max': 1.0},
        # Peaux moyennes
        {'h_min': 0, 'h_max': 50, 's_min': 0.2, 's_max': 0.8, 'v_min': 0.2, 'v_max': 0.95},
        # Peaux foncées
        {'h_min': 0, 'h_max': 50, 's_min': 0.15, 's_max': 0.75, 'v_min': 0.1, 'v_max': 0.7},
    ]
    
    @staticmethod
    def validate_confidence(confidence_cnn, confidence_mamba=None):
        """
        Vérifie que la confiance est au-dessus du seuil minimum
        
        Args:
            confidence_cnn: Confiance du modèle CNN
            confidence_mamba: Confiance du modèle Mamba (optionnel)
        
        Returns:
            dict: {'valid': bool, 'reason': str, 'confidence_avg': float}
        """
        if confidence_mamba is not None:
            avg_confidence = (confidence_cnn + confidence_mamba) / 2
        else:
            avg_confidence = confidence_cnn
        
        is_valid = avg_confidence >= ImageValidator.MIN_CONFIDENCE
        
        return {
            'valid': bool(is_valid),
            'reason': f'Confiance moyenne ({avg_confidence*100:.1f}%) {"au-dessus" if is_valid else "en-dessous"} du seuil ({ImageValidator.MIN_CONFIDENCE*100:.0f}%)',
            'confidence_avg': round(float(avg_confidence), 4),
            'check_type': 'confidence'
        }
    
    @staticmethod
    def validate_model_agreement(predicted_class_cnn, predicted_class_mamba, 
                                 confidence_cnn, confidence_mamba):
        """
        Vérifie la cohérence entre les 2 modèles
        
        Args:
            predicted_class_cnn: Classe prédite par CNN
            predicted_class_mamba: Classe prédite par Mamba
            confidence_cnn: Confiance CNN
            confidence_mamba: Confiance Mamba
        
        Returns:
            dict: {'valid': bool, 'reason': str, 'agreement': bool}
        """
        if predicted_class_mamba is None:
            return {
                'valid': True,
                'reason': 'Modèle Mamba non disponible - validation ignorée',
                'agreement': None,
                'check_type': 'agreement'
            }
        
        # Vérifier si les classes prédites sont identiques
        same_class = predicted_class_cnn == predicted_class_mamba
        
        # Vérifier la différence de confiance
        confidence_diff = abs(confidence_cnn - confidence_mamba)
        confidence_similar = confidence_diff <= ImageValidator.MAX_MODEL_DISAGREEMENT
        
        is_valid = same_class or confidence_similar
        
        if same_class and confidence_similar:
            reason = f'Les 2 modèles sont en accord (même classe, différence de confiance: {confidence_diff*100:.1f}%)'
        elif same_class:
            reason = f'Les 2 modèles prédisent la même classe mais avec des confiances divergentes ({confidence_diff*100:.1f}%)'
        elif confidence_similar:
            reason = f'Les modèles prédisent des classes différentes mais avec des confiances similaires'
        else:
            reason = f'⚠️ INCOHÉRENCE: Les modèles prédisent des classes différentes ({predicted_class_cnn} vs {predicted_class_mamba}) avec une grande différence de confiance ({confidence_diff*100:.1f}%)'
        
        return {
            'valid': bool(is_valid),
            'reason': reason,
            'agreement': bool(same_class) if same_class is not None else None,
            'confidence_diff': round(float(confidence_diff), 4),
            'check_type': 'agreement'
        }
    
    @staticmethod
    def detect_skin_tones(image_path):
        """
        Analyse les couleurs dominantes de l'image pour détecter les tons chair
        
        Args:
            image_path: Chemin vers l'image
        
        Returns:
            dict: {'valid': bool, 'reason': str, 'skin_percentage': float}
        """
        try:
            # Charger l'image
            img = Image.open(image_path)
            
            # Convertir en RGB si nécessaire
            if img.mode != 'RGB':
                img = img.convert('RGB')
            
            # Redimensionner pour accélérer le calcul (200x200 suffisant)
            img_small = img.resize((200, 200), Image.Resampling.LANCZOS)
            img_array = np.array(img_small)
            
            # Convertir en HSV pour détecter les tons chair
            hsv_array = np.array([
                colorsys.rgb_to_hsv(r/255, g/255, b/255) 
                for row in img_array 
                for r, g, b in row
            ])
            
            # Compter les pixels qui correspondent à des tons chair
            skin_pixels = 0
            total_pixels = len(hsv_array)
            
            for h, s, v in hsv_array:
                h_deg = h * 360  # Convertir en degrés
                
                for skin_range in ImageValidator.SKIN_TONE_RANGES:
                    if (skin_range['h_min'] <= h_deg <= skin_range['h_max'] and
                        skin_range['s_min'] <= s <= skin_range['s_max'] and
                        skin_range['v_min'] <= v <= skin_range['v_max']):
                        skin_pixels += 1
                        break
            
            # Calculer le pourcentage
            skin_percentage = skin_pixels / total_pixels
            
            is_valid = skin_percentage >= ImageValidator.MIN_SKIN_TONE_PERCENTAGE
            
            return {
                'valid': bool(is_valid),
                'reason': f'{skin_percentage*100:.1f}% de tons chair détectés (seuil: {ImageValidator.MIN_SKIN_TONE_PERCENTAGE*100:.0f}%)',
                'skin_percentage': round(float(skin_percentage), 4),
                'check_type': 'skin_tone'
            }
            
        except Exception as e:
            return {
                'valid': True,  # En cas d'erreur, on ne bloque pas
                'reason': f'Erreur lors de l\'analyse des couleurs: {str(e)}',
                'skin_percentage': None,
                'check_type': 'skin_tone',
                'error': True
            }
    
    @staticmethod
    def detect_text_or_graphics(image_path):
        """
        Détecte si l'image contient beaucoup de texte ou de graphiques
        (logos, tickets, documents)
        
        Args:
            image_path: Chemin vers l'image
        
        Returns:
            dict: {'valid': bool, 'reason': str, 'suspicious': bool}
        """
        try:
            # Charger l'image
            img = Image.open(image_path)
            
            # Convertir en niveaux de gris
            gray = img.convert('L')
            gray_array = np.array(gray)
            
            # Calculer l'entropie (mesure du "désordre" dans l'image)
            # Les images naturelles (peau) ont une entropie modérée
            # Les logos/textes ont souvent une entropie faible (grandes zones uniformes)
            hist, _ = np.histogram(gray_array.flatten(), bins=256, range=(0, 256))
            hist = hist / hist.sum()  # Normaliser
            entropy = -np.sum(hist * np.log2(hist + 1e-10))
            
            # Les images de peau ont généralement une entropie entre 5 et 7.5
            # Les logos/documents ont souvent < 5 ou > 7.5
            is_natural = 5.0 <= entropy <= 7.8
            
            # Détecter les grandes zones uniformes (caractéristique des logos/textes)
            # Calculer l'écart-type - les images naturelles ont un écart-type modéré
            std_dev = np.std(gray_array)
            
            # Les images de peau ont généralement std > 20
            # Les logos/documents ont souvent std < 20 (peu de variation)
            has_variation = std_dev > 15
            
            is_valid = is_natural and has_variation
            
            reason_parts = []
            if not is_natural:
                if entropy < 5.0:
                    reason_parts.append(f'⚠️ Faible entropie ({entropy:.2f}) - peut être un logo ou document')
                else:
                    reason_parts.append(f'⚠️ Entropie élevée ({entropy:.2f}) - peut être un graphique complexe')
            
            if not has_variation:
                reason_parts.append(f'⚠️ Faible variation de couleurs (std={std_dev:.1f}) - caractéristique de logos/textes')
            
            if is_valid:
                reason = f'Image naturelle détectée (entropie={entropy:.2f}, std={std_dev:.1f})'
            else:
                reason = ' | '.join(reason_parts)
            
            return {
                'valid': bool(is_valid),
                'reason': reason,
                'suspicious': bool(not is_valid),
                'entropy': round(float(entropy), 2),
                'std_dev': round(float(std_dev), 2),
                'check_type': 'text_graphics'
            }
            
        except Exception as e:
            return {
                'valid': True,  # En cas d'erreur, on ne bloque pas
                'reason': f'Erreur lors de la détection de texte/graphiques: {str(e)}',
                'suspicious': False,
                'check_type': 'text_graphics',
                'error': True
            }
    
    @staticmethod
    def validate_image(image_path, predicted_class_cnn, confidence_cnn,
                      predicted_class_mamba=None, confidence_mamba=None):
        """
        Validation complète d'une image avec tous les critères
        
        Args:
            image_path: Chemin vers l'image
            predicted_class_cnn: Classe prédite par CNN
            confidence_cnn: Confiance CNN
            predicted_class_mamba: Classe prédite par Mamba (optionnel)
            confidence_mamba: Confiance Mamba (optionnel)
        
        Returns:
            dict: Résultat de validation complet
        """
        checks = []
        
        # 1. Vérifier la confiance
        confidence_check = ImageValidator.validate_confidence(confidence_cnn, confidence_mamba)
        checks.append(confidence_check)
        
        # 2. Vérifier l'accord entre modèles (si Mamba disponible)
        if predicted_class_mamba is not None:
            agreement_check = ImageValidator.validate_model_agreement(
                predicted_class_cnn, predicted_class_mamba,
                confidence_cnn, confidence_mamba
            )
            checks.append(agreement_check)
        
        # 3. Détecter les tons chair
        skin_tone_check = ImageValidator.detect_skin_tones(image_path)
        checks.append(skin_tone_check)
        
        # 4. Détecter texte/graphiques
        text_check = ImageValidator.detect_text_or_graphics(image_path)
        checks.append(text_check)
        
        # Calculer le score de validation global
        valid_checks = [c for c in checks if c['valid']]
        total_checks = len(checks)
        validation_score = len(valid_checks) / total_checks
        
        # Déterminer si l'image est valide (au moins 75% des checks passent)
        is_valid = validation_score >= 0.75
        
        # Niveau de risque
        if validation_score >= 0.75:
            risk_level = 'low'
            risk_message = '✅ Image validée - Lésion cutanée détectée'
        elif validation_score >= 0.50:
            risk_level = 'medium'
            risk_message = '⚠️ Validation partielle - Vérifiez que l\'image montre bien une lésion cutanée'
        else:
            risk_level = 'high'
            risk_message = '❌ Image suspecte - Cette image ne semble pas être une lésion cutanée valide'
        
        return {
            'is_valid': bool(is_valid),
            'validation_score': round(float(validation_score), 2),
            'risk_level': risk_level,
            'risk_message': risk_message,
            'checks': checks,
            'checks_passed': int(len(valid_checks)),
            'checks_total': int(total_checks),
            'summary': {
                'confidence': confidence_check,
                'skin_tone': skin_tone_check,
                'text_graphics': text_check
            }
        }
