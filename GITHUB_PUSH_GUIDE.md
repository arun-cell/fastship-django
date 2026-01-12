# Push to GitHub - Complete Guide

## Step 1: Configure Git (One-time setup)

First, set your Git identity:

```bash
# Replace with your actual name and email
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

Or set it only for this repository (without --global):

```bash
git config user.name "Your Name"
git config user.email "your.email@example.com"
```

## Step 2: Commit Your Code

```bash
git commit -m "Initial commit: FastShip Django backend with React frontend"
```

## Step 3: Create GitHub Repository

1. Go to **https://github.com/new**
2. **Repository name**: `fastship-django`
3. **Description**: "Delivery management system with Django REST API and React"
4. Choose **Public** or **Private**
5. **DO NOT** check "Initialize with README" (we already have files)
6. Click **"Create repository"**

## Step 4: Connect and Push

After creating the repo, GitHub shows commands. Use these:

### Option A: HTTPS (Recommended for beginners)

```bash
# Replace YOUR_USERNAME with your GitHub username
git remote add origin https://github.com/YOUR_USERNAME/fastship-django.git

# Rename branch to main
git branch -M main

# Push to GitHub
git push -u origin main
```

### Option B: SSH (If you have SSH keys)

```bash
git remote add origin git@github.com:YOUR_USERNAME/fastship-django.git
git branch -M main
git push -u origin main
```

## 🔐 Authentication

If prompted for credentials:

- **Username**: Your GitHub username
- **Password**: Use a **Personal Access Token** (not your GitHub password)
  - Create token: https://github.com/settings/tokens
  - Click "Generate new token (classic)"
  - Select scope: `repo` (check the box)
  - Click "Generate token"
  - **Copy the token** (you won't see it again!)
  - Use this token as your password

## ✅ Quick Command Summary

```bash
# 1. Configure Git (if not done already)
git config --global user.name "Your Name"
git config --global user.email "your@email.com"

# 2. Commit (if not done)
git commit -m "Initial commit: FastShip Django backend"

# 3. Add remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/fastship-django.git

# 4. Rename branch
git branch -M main

# 5. Push
git push -u origin main
```

## 🎉 Done!

Your code is now on GitHub! Visit: `https://github.com/YOUR_USERNAME/fastship-django`

---

## 📝 Future Updates

To push changes in the future:

```bash
git add .
git commit -m "Your commit message describing changes"
git push
```
