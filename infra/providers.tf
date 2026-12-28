# ============================================
# providers.tf - SkinScan PFA 2026
# Auteur : Nourelhouda Aberffi
# 
# Ce fichier dit à Terraform quel "provider" utiliser.
# Un provider = le service qu'on veut gérer (Docker, AWS, Azure...)
# Ici on utilise Docker car notre infra tourne en local.
# ============================================

terraform {
  # Version minimale de Terraform requise
  required_version = ">= 1.0.0"

  required_providers {
    # On utilise le provider Docker de Kreuzwerker
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

# Configuration du provider Docker
# Il se connecte au Docker qui tourne sur notre machine
provider "docker" {
  # Sur Windows avec Docker Desktop
  host = "npipe:////.//pipe//docker_engine"
}
