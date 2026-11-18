# GreenGrid: A Decentralized Renewable Energy-Aware Smart Home Computing Scheduler

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat&logo=fastapi)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=flat&logo=vite)](https://vitejs.dev)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-Backend%20Storage-3ECF8E?style=flat&logo=supabase)](https://supabase.com)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.20-363636?style=flat&logo=solidity)](https://soliditylang.org)
[![Python](https://img.shields.io/badge/Python-3.14+-3776AB?style=flat&logo=python)](https://www.python.org)

> **Hackathon Problem Statement:**
> *"Build a decentralized scheduler that coordinates idle smart-home appliances to run deferrable compute tasks when the grid has the most renewable energy."*

GreenGrid coordinates residential computing hardware and smart-home energy assets (Solar Inverters, Battery Energy Storage Systems, EV Wallboxes, and Edge Computing Nodes) into an autonomous, clean-energy computing fabric.

---

## ⚡ Real-World Physical Objects & Smart-Home Appliances

Rather than treating ordinary home appliances (refrigerators or washing machines) as arbitrary compute servers, GreenGrid models the **actual physical energy and computing equipment** present in modern sustainable homes:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        SMART HOME RESIDENCE                            │
│                                                                        │
│   ┌─────────────────────┐               ┌──────────────────────────┐   │
│   │   SOLAR INVERTER    │               │   BATTERY STORAGE (BESS) │   │
│   │ Enphase IQ8+ / SMA  │───────────────│ Tesla Powerwall 3 / 13.5k│   │
│   │ DC Volts, Current,  │  Solar Clean  │ SoC%, Current Flow (kW)  │   │
│   │ AC Output (4.8kW)   │     Power     │ State of Health: 99.4%   │   │
│   └─────────────────────┘               └──────────────────────────┘   │
│              │                                        │                │
│              ▼                                        ▼                │
│   ┌─────────────────────────────────────────────────────────────┐      │
│   │          RESIDENTIAL EDGE COMPUTING APPLIANCE               │      │
│   │  Raspberry Pi 5 Octa-Cluster / Intel NUC 13 / Jetson Orin   │      │
│   │  Executes Deferrable AI Computations during Peak Solar      │      │
│   └─────────────────────────────────────────────────────────────┘      │
│              │                                        │                │
│              ▼                                        ▼                │
│   ┌─────────────────────┐               ┌──────────────────────────┐   │
│   │ SMART EV WALLBOX    │               │ SMART HEAT PUMP (HVAC)   │   │
│   │ Wallbox Quasar 2    │               │ Mitsubishi Hyper-Heating │   │
│   │ V2H Bidirectional   │               │ Thermal Inertia Buffer   │   │
│   └─────────────────────┘               └──────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────┘
```

1. **Solar Inverters**: Real-world telemetry including DC Array Voltage (384.2 V), DC Current (12.5 A), AC Power Generation (kW), Inverter Efficiency (97.4%), and Operating Temperature.
2. **Residential Battery Energy Storage Systems (BESS)**: Tesla Powerwall 3 / Enphase IQ Battery units with live State-of-Charge (SoC %), Charge/Discharge Flow rates (+2.8 kW), Cell Health %, and autonomous zero-grid dispatch modes.
3. **Smart Bidirectional EV Wallbox Chargers (V2H/V2G)**: Quasar 2 / Tesla Universal Wall Connectors monitoring connected vehicle battery % and prioritizing solar excess charging.
4. **Physical Residential Compute Nodes**: 
   - **Home A**: Raspberry Pi 5 Octa-Cluster (8-node PoE+ edge cluster).
   - **Home B**: Intel NUC 13 Pro Mini-PC (12-core residential server).
   - **Home C**: AMD Ryzen 9 7950X + Nvidia Jetson Orin Nano AI workstation.
   - **Home D**: Synology DS923+ / Low-Power Intel Eco-NAS.
5. **Real Computing Workloads**:
   - Rooftop solar thermal micro-crack edge detection (Pillow convolution matrix).
   - Grid inverter harmonic distortion and load-flow FFT regression (NumPy/Pandas).

---

## ☁️ Supabase as Backend Storage Software

GreenGrid features full native integration with **Supabase Backend Storage Software** (`supabase` Python library + `@supabase/supabase-js`):

- **Supabase Cloud Object Storage Buckets**:
  - `task-outputs`: Stores all computed high-resolution image artifacts, edge detection outputs, and before/after comparisons.
  - `telemetry-logs`: Stores raw IoT appliance telemetry streams and regression reports.
  - `smart-home-configs`: Stores decentralized mesh topology manifests.
- **Supabase Database Table Sync**:
  - 1-Click synchronization of all tables (`smart_homes`, `computing_nodes`, `computing_tasks`, `blockchain_transactions`, `green_rewards`) to Supabase PostgreSQL.
  - Real-time generated SQL schema available under **Settings ➔ Get Supabase SQL Schema** for instant deployment in the Supabase Dashboard SQL Editor.
- **Hybrid Storage Engine**:
  - Fast, resilient local processing combined with live Supabase Storage bucket uploads.
  - Interactive Supabase settings panel to configure custom `SUPABASE_URL` and `SUPABASE_KEY`.

---

## 🚀 Quick Start Guide

### Step 1: Start FastAPI Backend
```powershell
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```
- API Endpoint: `http://127.0.0.1:8000`
- Interactive Swagger Docs: `http://127.0.0.1:8000/docs`

### Step 2: Start Vite Frontend
```powershell
cd frontend
npm run dev
```
- Web Application: `http://127.0.0.1:5173`

---

## 🔑 Demo Credentials

- **Admin Account**: `admin@greengrid.io` / `GreenAdmin2025!`
- **Home Owner Account**: `homeowner@greengrid.io` / `GreenHome2025!`
- *(1-Click Auto Fill buttons available directly on the login screen)*

---

## 🧪 Verified Demonstration Walkthrough

1. **Log in**: Open `http://localhost:5173` and click the 1-Click Admin Fill button.
2. **3D SCADA Control Room**: Explore the realistic 3D energy network with solar arrays, rotating wind turbines, transmission pylon, and smart homes with lit server racks. Use the 3D Object Locator bar to quickly jump to any station.
3. **Control Smart Devices**: In **Smart Homes**, click **"Control & Inspect Smart Devices"** to interactively toggle Tesla Powerwall dispatch modes (`Clean Compute Priority`), switch Wallbox EV charging profiles, and set inverter modes.
4. **Network Diagram in Real Objects**: In **Decentralized Network**, view the physical equipment diagram and test the 6 connected industrial instruments (Span.io smart breaker panel, Schneider AMI smart meter, Fluke power quality analyzer).
5. **Execute Real Computation**: In **Computing Tasks**, click **"Execute Real Task"** to run actual Python Pillow edge convolution, generate before/after comparisons, and verify avoided carbon.
6. **Supabase Storage & Sync**: In **Settings ➔ Supabase Backend Storage**, view active buckets (`task-outputs`), run 1-click database sync, or generate PostgreSQL schemas.
7. **Intelligent Scheduler**: View the 24-hour dispatch matrix showing how compute tasks are deferred into clean midday solar windows.
8. **Blockchain Explorer**: View the animated cryptographic block chain and human-readable transaction receipts.
