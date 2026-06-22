# 🛡️ SentinelOps: Automated Visual Inspection & Incident Queue System

A production-grade, highly scalable Industrial Automation Backend API built with **Node.js, TypeScript, and Express**. This system is specifically architected to handle high-frequency inspection data (e.g., steel surface and weld defect screening) from edge IoT devices, utilizing event-driven queues to prevent server choking.

---

## 🚀 Key Architectural Features

* **🛡️ Enterprise-Grade Security:** Wired with `helmet` for HTTP headers protection and robust input validation via **Zod schemas** acting as a rigid security gateway.
* **🏗️ Layered Clean Architecture:** Fully structured using the Controller-Service-Repository pattern in strict **TypeScript** for absolute type safety and maintainability.
* **💾 Database Persistence:** Integrated with **PostgreSQL** using **Drizzle ORM** for top-tier query performance alongside automated SQL schema migration setups.
* **⚡ High-Concurrency Ready (Infrastructure Ready):** Pre-configured hooks for **Redis Connection** and **BullMQ Background Workers** to handle heavy asynchronous processing asynchronously.
* **🩺 Production Observability:** Built-in Kubernetes-ready health checks (`/api/health/live` and `/api/health/ready`) to monitor memory metrics and service status.
* **🐳 DevOps Native:** Completely containerized using Docker with optimized multi-stage builds.

---

## 📁 Tech Stack Used

* **Runtime:** Node.js (v20+)
* **Language:** TypeScript
* **Framework:** Express.js
* **ORM & DB:** Drizzle ORM + PostgreSQL
* **Caching & Queue:** Redis + BullMQ
* **Validation & Security:** Zod, Helmet, Express-Rate-Limit
* **Containerization:** Docker & Docker-Compose
