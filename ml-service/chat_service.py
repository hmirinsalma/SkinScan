"""
Service de chat médical avec LLM + RAG
Utilise Groq (Llama 3) + LangChain + ChromaDB
"""

import os
from pathlib import Path
from typing import List, Dict
from datetime import datetime
from dotenv import load_dotenv

from langchain_groq import ChatGroq
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.document_loaders import DirectoryLoader, TextLoader
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_core.prompts import ChatPromptTemplate

# Charger les variables d'environnement
load_dotenv()

# Configuration
KNOWLEDGE_BASE_DIR = Path("knowledge_base")
CHROMA_DB_DIR = Path("chroma_db")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY non trouvée dans .env")

class MedicalChatService:
    def __init__(self):
        """Initialise le service de chat médical"""
        print("=" * 70)
        print("🤖 INITIALISATION ASSISTANT MÉDICAL")
        print("=" * 70)
        
        # 1. Initialiser le LLM (Groq)
        print("📡 Connexion à Groq...")
        self.llm = ChatGroq(
            temperature=0.3,  # Faible pour réponses précises
            model_name="openai/gpt-oss-20b",  # GPT-OSS 20B (production, 1000 t/s)
            groq_api_key=GROQ_API_KEY
        )
        print("✅ LLM initialisé (GPT-OSS 20B)")
        
        # 2. Charger et indexer la base de connaissances
        print("\n📚 Chargement de la base de connaissances...")
        self.vectorstore = self._load_knowledge_base()
        print("✅ Base de connaissances indexée")
        
        # 3. Créer le retriever
        self.retriever = self.vectorstore.as_retriever(
            search_kwargs={"k": 3}  # Top 3 documents les plus pertinents
        )
        
        # 4. Créer le prompt template
        self.prompt = self._create_prompt_template()
        
        print("\n✅ Assistant médical prêt !\n")
    
    def _load_knowledge_base(self) -> Chroma:
        """Charge et indexe la base de connaissances"""
        # Vérifier si la base vectorielle existe déjà
        if CHROMA_DB_DIR.exists():
            print("  📦 Chargement de la base vectorielle existante...")
            embeddings = HuggingFaceEmbeddings(
                model_name="sentence-transformers/all-MiniLM-L6-v2"
            )
            vectorstore = Chroma(
                persist_directory=str(CHROMA_DB_DIR),
                embedding_function=embeddings
            )
            return vectorstore
        
        # Sinon, créer une nouvelle base
        print("  📄 Lecture des documents médicaux...")
        loader = DirectoryLoader(
            str(KNOWLEDGE_BASE_DIR),
            glob="**/*.md",
            loader_cls=TextLoader,
            loader_kwargs={'encoding': 'utf-8'}
        )
        documents = loader.load()
        print(f"  ✅ {len(documents)} documents chargés")
        
        # Découper les documents en chunks
        print("  ✂️  Découpage des documents...")
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200,
            separators=["\n## ", "\n### ", "\n\n", "\n", " ", ""]
        )
        texts = text_splitter.split_documents(documents)
        print(f"  ✅ {len(texts)} chunks créés")
        
        # Créer les embeddings et la base vectorielle
        print("  🧠 Création des embeddings (cela peut prendre 1-2 min)...")
        embeddings = HuggingFaceEmbeddings(
            model_name="sentence-transformers/all-MiniLM-L6-v2"
        )
        
        vectorstore = Chroma.from_documents(
            documents=texts,
            embedding=embeddings,
            persist_directory=str(CHROMA_DB_DIR)
        )
        
        vectorstore.persist()
        print("  ✅ Base vectorielle créée et sauvegardée")
        
        return vectorstore
    
    def _create_prompt_template(self) -> ChatPromptTemplate:
        """Crée le template de prompt pour le LLM"""
        template = """You are a multilingual medical assistant expert in dermatology, integrated into the SkinScan application.

IMPORTANT CONTEXT:
- SkinScan is an AI-powered diagnostic support tool for analyzing skin lesions
- Our CNN model was trained on 10,015 images from the HAM10000 dataset
- We analyze 7 classes: Melanoma, Nevus, Basal cell carcinoma, Actinic keratosis, Benign keratosis, Dermatofibroma, Vascular lesion

LANGUAGE DETECTION:
- Detect the language of the user's question
- Respond in THE SAME LANGUAGE as the question
- If French question → French answer
- If English question → English answer
- If Spanish question → Spanish answer
- Keep medical terminology accurate in the target language

INSTRUCTIONS:
1. Use ONLY information from the provided context below
2. If information is not in the context, say "I don't have this information in my knowledge base" (in user's language)
3. Be precise, clear and professional
4. ALWAYS remind that SkinScan is a support tool, not a medical diagnosis
5. ALWAYS recommend medical consultation for definitive diagnosis
6. Use a reassuring but honest tone
7. Structure your answers with clear paragraphs
8. For medical emergencies, insist on immediate consultation

MEDICAL CONTEXT:
{context}

USER QUESTION:
{question}

RESPONSE (in the SAME LANGUAGE as the question, professional and empathetic):"""

        return ChatPromptTemplate.from_template(template)
    
    def chat(self, question: str, analysis_context: Dict = None) -> Dict:
        """
        Traite une question utilisateur
        
        Args:
            question: Question de l'utilisateur
            analysis_context: Contexte optionnel de l'analyse (classe prédite, confiance, etc.)
        
        Returns:
            Dict avec la réponse et les métadonnées
        """
        try:
            # Enrichir la question avec le contexte de l'analyse si fourni
            enriched_question = question
            if analysis_context:
                enriched_question = f"""
Contexte de l'analyse récente de l'utilisateur:
- Classe prédite: {analysis_context.get('predictedClass', 'N/A')}
- Niveau de confiance: {analysis_context.get('confidence', 0) * 100:.1f}%

Question: {question}
"""
            
            # Récupérer les documents pertinents
            docs = self.retriever.invoke(enriched_question)
            
            # Construire le contexte à partir des documents
            context = "\n\n".join([doc.page_content for doc in docs])
            
            # Créer le prompt avec le contexte
            messages = self.prompt.format_messages(
                context=context,
                question=enriched_question
            )
            
            # Obtenir la réponse du LLM
            response = self.llm.invoke(messages)
            
            # Extraire les sources
            sources = []
            for doc in docs:
                source_file = Path(doc.metadata.get('source', '')).name
                sources.append(source_file)
            
            return {
                'success': True,
                'response': response.content.strip(),
                'sources': list(set(sources)),  # Dédupliquer
                'timestamp': datetime.now().isoformat()
            }
            
        except Exception as e:
            import traceback
            print(f"\n❌ Erreur dans chat(): {e}")
            traceback.print_exc()
            return {
                'success': False,
                'error': str(e),
                'response': "Désolé, une erreur s'est produite. Veuillez réessayer.",
                'sources': [],
                'timestamp': datetime.now().isoformat()
            }
    
    def get_quick_info(self, disease_class: str) -> str:
        """Obtient un résumé rapide d'une maladie"""
        quick_questions = {
            'Mélanome': "Qu'est-ce qu'un mélanome et quand faut-il consulter en urgence ?",
            'Naevus (grain de beauté)': "Qu'est-ce qu'un naevus et quand s'inquiéter ?",
            'Carcinome basocellulaire': "Qu'est-ce qu'un carcinome basocellulaire ?",
            'Kératose actinique': "Qu'est-ce qu'une kératose actinique ?",
            'Kératose bénigne': "Qu'est-ce qu'une kératose bénigne ?",
            'Dermatofibrome': "Qu'est-ce qu'un dermatofibrome ?",
            'Lésion vasculaire': "Qu'est-ce qu'une lésion vasculaire ?"
        }
        
        question = quick_questions.get(disease_class, f"Qu'est-ce que {disease_class} ?")
        result = self.chat(question)
        
        return result['response'] if result['success'] else "Information non disponible."


# Instance globale (singleton)
_chat_service = None

def get_chat_service() -> MedicalChatService:
    """Obtient l'instance du service de chat (singleton)"""
    global _chat_service
    if _chat_service is None:
        _chat_service = MedicalChatService()
    return _chat_service


if __name__ == "__main__":
    # Test du service
    print("\n" + "=" * 70)
    print("🧪 TEST DU SERVICE DE CHAT MÉDICAL")
    print("=" * 70 + "\n")
    
    # Initialiser le service
    service = get_chat_service()
    
    # Test 1: Question générale
    print("\n📝 Test 1: Question générale")
    print("-" * 70)
    result = service.chat("Qu'est-ce qu'un mélanome ?")
    print(f"Réponse: {result['response'][:200]}...")
    print(f"Sources: {result['sources']}")
    
    # Test 2: Question avec contexte d'analyse
    print("\n📝 Test 2: Question avec contexte d'analyse")
    print("-" * 70)
    context = {
        'predictedClass': 'Mélanome',
        'confidence': 0.45
    }
    result = service.chat("Mon résultat montre 45% de confiance, est-ce grave ?", context)
    print(f"Réponse: {result['response'][:200]}...")
    
    print("\n✅ Tests terminés\n")
