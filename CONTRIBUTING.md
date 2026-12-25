# Guide de collaboration Git & GitHub — SkinScan (PFA 2026)

Ce dépôt suit un workflow **Git Flow simplifié** adapté à une équipe de **2 développeurs (binôme)**.

## 1. Structure des branches

| Branche | Rôle | Règle |
|---|---|---|
| `main` | Version stable / production / démo d'examen | Protégée. Merge uniquement via Pull Request depuis `develop` (ou `hotfix/*`). |
| `develop` | Branche d'intégration | Protégée. Merge uniquement via Pull Request depuis une branche de travail + revue du binôme. |
| `feature/<scope>-<tache>` | Nouvelle fonctionnalité ou module DevOps | Créée depuis `develop`, supprimée après merge. |
| `fix/<scope>-<bug>` | Correction de bug | Créée depuis `develop`, supprimée après merge. |
| `chore/<tache>` | Configuration, nettoyage, maintenance | Créée depuis `develop`, supprimée après merge. |
| `docs/<sujet>` | Documentation | Créée depuis `develop`, supprimée après merge. |

## 2. Identité Git (obligatoire pour chaque membre)

Chaque membre configure **sa propre identité GitHub** sur son poste :

```bash
git config user.name "<VOTRE_NOM>"
git config user.email "<VOTRE_EMAIL_GITHUB>"
```

Ne jamais commiter avec l'identité de l'autre membre.

## 3. Cycle quotidien

```bash
# 1. Partir de la dernière version de develop
git checkout develop
git pull origin develop
git checkout -b feature/<scope>-<tache>

# 2. Travailler, vérifier, commiter (Conventional Commits)
git status
git diff
git add <fichiers>
git commit -m "feat(<scope>): description claire"

# 3. Synchroniser avant la Pull Request
git fetch origin
git rebase origin/develop

# 4. Pousser la branche et ouvrir une PR vers develop
git push -u origin feature/<scope>-<tache>
```

## 4. Convention de commits

Préfixes : `feat:`, `fix:`, `chore:`, `ci:`, `build:`, `infra:`, `test:`, `docs:`, `refactor:`

## 5. Pull Requests & revues

1. Lier la carte Trello et l'issue GitHub (`Closes #<numéro>`).
2. Remplir la checklist du template PR.
3. L'autre membre du binôme relit, teste si nécessaire, puis approuve.
4. Privilégier **Merge commit** pour conserver l'attribution exacte des commits de chaque membre.
5. Lorsque `develop` est stable et validé par la CI, ouvrir une PR de release `develop` → `main` et créer un tag (`v1.0.0`, etc.).

## 6. Sécurité

- Ne **jamais** commiter de fichiers `.env`, clés API (`GROQ_API_KEY`), mots de passe, `appsettings.Development.json` ou fichiers Terraform `*.tfstate` / `*.tfvars`.
- Les données générées à l'exécution (`ml-service/chroma_db/`, logs, uploads) ne sont pas suivies par Git.
