import chromadb
from sentence_transformers import SentenceTransformer

SAMPLE_SRS_DOCS = [
    {
        "id": "sample_1",
        "text": (
            "SRS for Online Banking System. Functional Requirements: User Registration "
            "with email verification. Secure Login with 2FA. Account Dashboard showing balance. "
            "Fund Transfer between accounts. Bill Payment. Transaction History. Non-Functional: "
            "99.9% uptime. Response time under 2 seconds. SSL encryption. Stakeholders: "
            "Customers, Bank Staff, Administrators."
        ),
    },
    {
        "id": "sample_2",
        "text": (
            "SRS for E-Learning Management System. Functional Requirements: Student Registration. "
            "Course Catalog Browsing. Video Lecture Streaming. Assignment Submission and Grading. "
            "Discussion Forum. Progress Tracking. Certificate Generation. Non-Functional: Support "
            "5000 concurrent users. Stakeholders: Students, Instructors, Administrators."
        ),
    },
    {
        "id": "sample_3",
        "text": (
            "SRS for Hospital Management System. Functional Requirements: Patient Registration. "
            "Doctor Appointment Scheduling. Electronic Medical Records. Prescription Management. "
            "Lab Test Results. Billing Processing. Pharmacy Inventory. Non-Functional: HIPAA "
            "compliance. Data encrypted. Stakeholders: Patients, Doctors, Nurses, Pharmacists, "
            "Administrators."
        ),
    },
    {
        "id": "sample_4",
        "text": (
            "SRS for E-Commerce Platform. Functional Requirements: Product Catalog with search. "
            "Shopping Cart. Secure Checkout with payments. Order Tracking. Seller Dashboard. "
            "Review and Rating System. Coupon Management. Non-Functional: Handle 10000 concurrent "
            "users. PCI-DSS compliance. Stakeholders: Buyers, Sellers, Delivery Partners, "
            "Administrators."
        ),
    },
    {
        "id": "sample_5",
        "text": (
            "SRS for Task Management Application. Functional Requirements: User Authentication. "
            "Project Creation. Task Assignment with deadlines. Kanban Board. Time Tracking. "
            "File Attachment. Team Collaboration. Notifications. Reporting Dashboard. Role-based "
            "access control. Non-Functional: 99.5% availability. Mobile-responsive. Stakeholders: "
            "Project Managers, Team Members, Clients."
        ),
    },
]


class RAGService:
    def __init__(self):
        self._model = None
        self._collection = None
        self._client = None

    def _ensure_initialized(self):
        if self._model is not None:
            return
        self._model = SentenceTransformer("all-MiniLM-L6-v2")
        self._client = chromadb.Client()
        try:
            self._collection = self._client.get_collection("srs_examples")
        except Exception:
            self._collection = self._client.create_collection("srs_examples")
            docs = [doc["text"] for doc in SAMPLE_SRS_DOCS]
            ids = [doc["id"] for doc in SAMPLE_SRS_DOCS]
            embeddings = self._model.encode(docs).tolist()
            self._collection.add(documents=docs, ids=ids, embeddings=embeddings)

    def retrieve_similar(self, query: str, n_results: int = 2) -> str:
        self._ensure_initialized()
        query_embedding = self._model.encode([query]).tolist()
        results = self._collection.query(
            query_embeddings=query_embedding, n_results=n_results
        )
        if results and results["documents"]:
            return "\n\n---\n\n".join(results["documents"][0])
        return ""


rag_service = RAGService()
