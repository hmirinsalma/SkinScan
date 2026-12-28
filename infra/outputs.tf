# ============================================
# outputs.tf - SkinScan PFA 2026
# Auteur : Salma Hmirine
#
# Ce fichier définit ce que Terraform affiche
# après avoir créé l'infrastructure.
# Utile pour savoir sur quels ports accéder aux services.
# ============================================

output "frontend_url" {
  description = "URL pour accéder au frontend SkinScan"
  value       = "http://localhost:${var.frontend_port}"
}

output "backend_url" {
  description = "URL pour accéder à l'API backend"
  value       = "http://localhost:${var.backend_port}"
}

output "ml_service_url" {
  description = "URL pour accéder au ML service"
  value       = "http://localhost:${var.ml_service_port}"
}

output "database_host" {
  description = "Host de la base de données MySQL"
  value       = "localhost:${var.db_port}"
}

output "network_name" {
  description = "Nom du réseau Docker créé"
  value       = docker_network.skinscan_network.name
}
