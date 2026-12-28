# ============================================
# variables.tf - SkinScan PFA 2026
# Auteur : Nourelhouda Aberffi
#
# Ce fichier définit les variables réutilisables.
# Au lieu d'écrire "skinscan_db" 10 fois dans le code,
# on le définit une fois ici et on l'utilise partout.
# ============================================

variable "project_name" {
  description = "Nom du projet"
  type        = string
  default     = "skinscan"
}

variable "db_name" {
  description = "Nom de la base de données MySQL"
  type        = string
  default     = "skinscan_db"
}

variable "db_user" {
  description = "Utilisateur MySQL"
  type        = string
  default     = "skinscan_user"
}

variable "db_password" {
  description = "Mot de passe MySQL"
  type        = string
  default     = "skinscan_password_2026"
  sensitive   = true  # Ne sera pas affiché dans les logs
}

variable "db_root_password" {
  description = "Mot de passe root MySQL"
  type        = string
  default     = "root_password_2026"
  sensitive   = true
}

variable "frontend_port" {
  description = "Port exposé pour le frontend"
  type        = number
  default     = 3000
}

variable "backend_port" {
  description = "Port exposé pour le backend"
  type        = number
  default     = 8080
}

variable "ml_service_port" {
  description = "Port exposé pour le ML service"
  type        = number
  default     = 5000
}

variable "db_port" {
  description = "Port exposé pour MySQL"
  type        = number
  default     = 3306
}
