# LLM-Based Personalized Disease Risk Prediction (MVP)

Type 2 Diabetes risk prediction and explanation app using **Claude AI**, with a FastAPI backend and React (Vite + Tailwind) frontend.

## Structure

- **`/backend`** – FastAPI app, `/predict_diabetes_risk` endpoint, Claude integration (Chain-of-Thought + pre-defined medical context).
- **`/frontend`** – React (Vite), Tailwind CSS, Lucide icons: form (Age, BMI, HbA1c, Clinical Notes), risk gauge, clinical insights card.
- **`/shared`** – Shared schemas and docs.

## Quick start

### 1. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate   # Windows
# source .venv/bin/activate  # macOS/Linux
pip install -r requirements.txt
cp .env.example .env
# Edit .env and set ANTHROPIC_API_KEY=your_key
uvicorn main:app --reload --port 8000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The app proxies `/api` to the backend at port 8000.

### 3. Environment

- **Backend**: Create `backend/.env` with `ANTHROPIC_API_KEY` (from [Anthropic Console](https://console.anthropic.com/)).

## API

- **POST `/predict_diabetes_risk`**  
  Body: `{ "age": number, "bmi": number, "hba1c": number, "clinical_notes": string }`  
  Response: `{ "risk_score": 0–100, "personalized_explanation": string }`

- **GET `/health`** – Health check.

## Disclaimer

For educational and decision-support use only. Not a substitute for professional medical advice.
