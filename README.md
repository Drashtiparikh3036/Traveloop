# Traveloop

Traveloop is an intelligent, collaborative platform designed to transform how individuals experience travel planning. By unifying multi-city itinerary building, visual timeline management, and financial optimization into a single, high-fidelity workspace, Traveloop bridges the gap between logistical complexity and the joy of discovery.

## 🌟 The Vision

Travel should be about the experience, not the spreadsheet. Traveloop's vision is to provide a seamless digital companion that handles the "heavy lifting" of travel logistics—budgeting, route efficiency, and scheduling—allowing travelers to focus on what truly matters: the journey.

## 🛠 Core Features

- **Multi-City Itinerary Builder**: A drag-and-drop workspace to craft complex journeys across dozens of global destinations.
- **Continuous Timeline Visualization**: A vertical, connected timeline that provides an intuitive bird's-eye view of your entire trip duration.
- **Smart Financial Dashboard**: Real-time cost estimation based on stay duration, meal preferences, and activity levels.
- **Route Efficiency Analysis**: Backend scoring systems that ensure your itinerary is optimized for both time and budget.
- **Packing Checklists**: Context-aware lists that ensure you're prepared for every destination in your tour.

## 🏗 Technical Architecture

Traveloop is built with a focus on modularity and data integrity, utilizing a modern full-stack architecture:

- **Frontend**: React 19 + Vite, leveraging a custom CSS design system inspired by premium European aesthetics.
- **Backend**: FastAPI (Python 3.10+), providing a high-performance asynchronous API layer.
- **Persistence**: A robust relational database schema (SQLAlchemy/SQLite) ensuring strict referential integrity between Users, Trips, Stops, and Expenses.
- **Engine**: A custom budget and logistics engine that computes geospatial data and financial forecasts.

### Database Schema Highlights
The relational model enforces normalization across several key entities:
- `trips`: The root entity for a journey.
- `cities`: A global registry of destinations with associated cost metrics and coordinates.
- `stops`: The junction entity connecting trips and cities with duration and ordering logic.
- `expenses`: Granular cost tracking linked to specific stops and categories.

## 🚀 Installation & Setup

### Prerequisites
- Python 3.10+
- Node.js 18+

### Quick Start
1. **Clone and Initialize**:
   ```bash
   git clone https://github.com/your-username/traveloop.git
   cd traveloop
   ```

2. **Backend Setup**:
   ```bash
   pip install -r server/requirements.txt
   python database/init_db.py  # Initialize and seed the database
   ```

3. **Frontend Setup**:
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Launch Platform**:
   ```bash
   python start.py
   ```
   *Access the platform at `http://localhost:5173`*

---
*Traveloop — Engineering the Future of Exploration.*
