# ============================================
# main.tf - SkinScan PFA 2026
# Auteur : Salma Hmirine
#
# Ce fichier décrit toute l'infrastructure :
# - Le réseau Docker
# - Les containers (database, backend, ml-service, frontend)
# ============================================

# -----------------------------------------------
# RÉSEAU : tous les containers communiquent ici
# -----------------------------------------------
resource "docker_network" "skinscan_network" {
  name   = "${var.project_name}_network"
  driver = "bridge"
}

# -----------------------------------------------
# VOLUME : stockage persistant pour MySQL
# Les données ne sont pas perdues au redémarrage
# -----------------------------------------------
resource "docker_volume" "mysql_data" {
  name = "${var.project_name}_mysql_data"
}

# -----------------------------------------------
# CONTAINER 1 : Base de données MySQL
# -----------------------------------------------
resource "docker_container" "database" {
  name  = "${var.project_name}_db"
  image = "mysql:8.0"

  # Variables d'environnement MySQL
  env = [
    "MYSQL_DATABASE=${var.db_name}",
    "MYSQL_USER=${var.db_user}",
    "MYSQL_PASSWORD=${var.db_password}",
    "MYSQL_ROOT_PASSWORD=${var.db_root_password}"
  ]

  # Port : machine:container
  ports {
    internal = 3306
    external = var.db_port
  }

  # Monter le volume pour persister les données
  volumes {
    volume_name    = docker_volume.mysql_data.name
    container_path = "/var/lib/mysql"
  }

  # Connecter au réseau SkinScan
  networks_advanced {
    name = docker_network.skinscan_network.name
  }

  restart = "unless-stopped"
}

# -----------------------------------------------
# CONTAINER 2 : Backend ASP.NET Core
# Démarre après la base de données
# -----------------------------------------------
resource "docker_container" "backend" {
  name  = "${var.project_name}_backend"
  image = "skinscan-backend:latest"

  env = [
    "ASPNETCORE_ENVIRONMENT=Development",
    "ConnectionStrings__DefaultConnection=Server=${var.project_name}_db;Port=3306;Database=${var.db_name};User=${var.db_user};Password=${var.db_password}"
  ]

  ports {
    internal = 8080
    external = var.backend_port
  }

  networks_advanced {
    name = docker_network.skinscan_network.name
  }

  # Démarre seulement après la base de données
  depends_on = [docker_container.database]

  restart = "unless-stopped"
}

# -----------------------------------------------
# CONTAINER 3 : ML Service Python
# -----------------------------------------------
resource "docker_container" "ml_service" {
  name  = "${var.project_name}_ml"
  image = "skinscan-ml-service:latest"

  env = [
    "PYTHONUNBUFFERED=1"
  ]

  ports {
    internal = 5000
    external = var.ml_service_port
  }

  networks_advanced {
    name = docker_network.skinscan_network.name
  }

  restart = "unless-stopped"
}

# -----------------------------------------------
# CONTAINER 4 : Frontend React (Nginx)
# -----------------------------------------------
resource "docker_container" "frontend" {
  name  = "${var.project_name}_frontend"
  image = "skinscan-frontend:latest"

  ports {
    internal = 80
    external = var.frontend_port
  }

  networks_advanced {
    name = docker_network.skinscan_network.name
  }

  depends_on = [docker_container.backend]

  restart = "unless-stopped"
}
