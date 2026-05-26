# Local Development Environment Setup

Guidelines for installing dependencies, establishing environment variables, and starting the local server:

## 1. Setup Environment
1. Copy the template:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and fill in local values for MongoDB connection URI and API keys.

## 2. Launch Development Server
Launch the next dev server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the luxury interface.

## 3. Test Credentials
To test layout views, you can sign in to the Guest Portal `/login` with:
- **Admin**:
  - Email: `admin@mysticmountain.com`
  - Password: `luxuryadmin123`
- **Valued Guest**:
  - Email: `guest@mysticmountain.com`
  - Password: `luxuryguest123`
