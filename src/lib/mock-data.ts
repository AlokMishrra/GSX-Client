import type { User, Client, Project, Milestone, Task, DailyReport, Approval, Invoice, Payment, Document, Meeting, Ticket, Risk, ChangeRequest, Deliverable, Notification, AuditLog } from "@/types"

export const currentUser: User = {
  id: "USR-001",
  email: "nishu.saini@globalservicex.com",
  name: "Nishu Saini",
  role: "CLIENT",
  phone: "+91 98765 43210",
  createdAt: "2025-01-15T00:00:00Z",
}

export const currentClient: Client = {
  id: "GSX-CLI-001",
  companyName: "Apnakit Quick Commerce",
  gstNumber: "27AABCU9603R1ZM",
  address: "42, MG Road, Sector 5",
  city: "Mumbai",
  state: "Maharashtra",
  country: "India",
  pincode: "400001",
  userId: "USR-001",
  createdAt: "2025-01-15T00:00:00Z",
}

export const clients: Client[] = [
  currentClient,
  {
    id: "GSX-CLI-002",
    companyName: "XYZ Fitness",
    gstNumber: "27AABCU9603R1ZN",
    address: "15, Park Street, Sector 12",
    city: "Bangalore",
    state: "Karnataka",
    country: "India",
    pincode: "560001",
    userId: "USR-004",
    createdAt: "2025-02-10T00:00:00Z",
  },
  {
    id: "GSX-CLI-003",
    companyName: "FoodExpress",
    gstNumber: "27AABCU9603R1ZP",
    address: "8, Anna Salai, T Nagar",
    city: "Chennai",
    state: "Tamil Nadu",
    country: "India",
    pincode: "600017",
    userId: "USR-005",
    createdAt: "2025-03-05T00:00:00Z",
  },
]

export const projectManager: User = {
  id: "USR-002",
  email: "rahul.sharma@globalservicex.com",
  name: "Rahul Sharma",
  role: "PROJECT_MANAGER",
  phone: "+91 98765 43211",
  createdAt: "2025-01-10T00:00:00Z",
}

export const projects: Project[] = [
  {
    id: "GSX-PRJ-001",
    name: "Apnakit Quick Commerce",
    type: "Web Application",
    description: "A full-stack quick commerce platform with real-time inventory tracking, instant delivery management, and AI-powered recommendations.",
    status: "DEVELOPMENT",
    startDate: "2025-05-01T00:00:00Z",
    endDate: "2025-09-30T00:00:00Z",
    estimatedDelivery: "2025-09-30T00:00:00Z",
    progress: 65,
    clientId: "GSX-CLI-001",
    projectManagerId: "USR-002",
    projectManager: projectManager,
    createdAt: "2025-05-01T00:00:00Z",
  },
  {
    id: "GSX-PRJ-002",
    name: "XYZ Fitness App",
    type: "Mobile Application",
    description: "Cross-platform fitness application with workout tracking, nutrition planning, and social features.",
    status: "DESIGN",
    startDate: "2025-06-15T00:00:00Z",
    endDate: "2025-12-15T00:00:00Z",
    estimatedDelivery: "2025-12-15T00:00:00Z",
    progress: 30,
    clientId: "GSX-CLI-002",
    projectManagerId: "USR-002",
    projectManager: projectManager,
    createdAt: "2025-06-15T00:00:00Z",
  },
  {
    id: "GSX-PRJ-003",
    name: "FoodExpress Delivery Platform",
    type: "Mobile Application",
    description: "Multi-vendor food delivery platform with real-time order tracking and restaurant management.",
    status: "TESTING",
    startDate: "2025-03-01T00:00:00Z",
    endDate: "2025-07-30T00:00:00Z",
    estimatedDelivery: "2025-07-30T00:00:00Z",
    progress: 85,
    clientId: "GSX-CLI-003",
    projectManagerId: "USR-002",
    projectManager: projectManager,
    createdAt: "2025-03-01T00:00:00Z",
  },
]

export const milestones: Milestone[] = [
  { id: "GSX-MS-001", name: "Discovery", description: "Requirements gathering, market research, and project planning", dueDate: "2025-05-15T00:00:00Z", completionPercent: 100, status: "APPROVED", projectId: "GSX-PRJ-001", createdAt: "2025-05-01T00:00:00Z" },
  { id: "GSX-MS-002", name: "UI Design", description: "Complete UI/UX design with wireframes and prototypes", dueDate: "2025-05-30T00:00:00Z", completionPercent: 100, status: "APPROVED", projectId: "GSX-PRJ-001", createdAt: "2025-05-01T00:00:00Z" },
  { id: "GSX-MS-003", name: "Development 50%", description: "Core features development - catalog, cart, checkout", dueDate: "2025-06-30T00:00:00Z", completionPercent: 45, status: "IN_PROGRESS", projectId: "GSX-PRJ-001", createdAt: "2025-05-01T00:00:00Z" },
  { id: "GSX-MS-004", name: "Testing", description: "QA testing, UAT, and bug fixes", dueDate: "2025-08-30T00:00:00Z", completionPercent: 0, status: "PENDING", projectId: "GSX-PRJ-001", createdAt: "2025-05-01T00:00:00Z" },
  { id: "GSX-MS-005", name: "Final Delivery", description: "Deployment, documentation, and project handover", dueDate: "2025-09-30T00:00:00Z", completionPercent: 0, status: "PENDING", projectId: "GSX-PRJ-001", createdAt: "2025-05-01T00:00:00Z" },
]

export const tasks: Task[] = [
  { id: "GSX-TSK-001", name: "Integrate Payment Gateway", description: "Integrate Razorpay payment gateway with UPI, cards, and netbanking", status: "IN_PROGRESS", priority: "HIGH", startDate: "2025-06-10T00:00:00Z", dueDate: "2025-06-18T00:00:00Z", projectId: "GSX-PRJ-001", assignedToId: "USR-003", createdAt: "2025-06-10T00:00:00Z" },
  { id: "GSX-TSK-002", name: "Order Tracking Module", description: "Real-time order tracking with GPS integration and status updates", status: "IN_PROGRESS", priority: "HIGH", startDate: "2025-06-08T00:00:00Z", dueDate: "2025-06-16T00:00:00Z", projectId: "GSX-PRJ-001", assignedToId: "USR-004", createdAt: "2025-06-08T00:00:00Z" },
  { id: "GSX-TSK-003", name: "Push Notification Setup", description: "Firebase push notification setup for order updates and promotions", status: "PENDING", priority: "MEDIUM", startDate: "2025-06-15T00:00:00Z", dueDate: "2025-06-20T00:00:00Z", projectId: "GSX-PRJ-001", assignedToId: "USR-005", createdAt: "2025-06-15T00:00:00Z" },
  { id: "GSX-TSK-004", name: "Admin Panel - User Management", description: "User listing, role management, and activity logs", status: "COMPLETED", priority: "MEDIUM", startDate: "2025-06-01T00:00:00Z", dueDate: "2025-06-05T00:00:00Z", projectId: "GSX-PRJ-001", assignedToId: "USR-003", createdAt: "2025-06-01T00:00:00Z" },
  { id: "GSX-TSK-005", name: "Product Search & Filter", description: "Advanced search with filters, sorting, and autocomplete", status: "COMPLETED", priority: "LOW", startDate: "2025-06-01T00:00:00Z", dueDate: "2025-06-04T00:00:00Z", projectId: "GSX-PRJ-001", assignedToId: "USR-004", createdAt: "2025-06-01T00:00:00Z" },
  { id: "GSX-TSK-006", name: "API Documentation", description: "Complete REST API documentation with Swagger/OpenAPI", status: "REVIEW", priority: "LOW", startDate: "2025-06-12T00:00:00Z", dueDate: "2025-06-15T00:00:00Z", projectId: "GSX-PRJ-001", assignedToId: "USR-005", createdAt: "2025-06-12T00:00:00Z" },
]

export const dailyReports: DailyReport[] = [
  {
    id: "GSX-RPT-001", date: "2025-06-12T00:00:00Z", hoursWorked: 6.5,
    tasksCompleted: ["Product listing module", "Cart page redesign"],
    tasksInProgress: ["Razorpay integration"],
    blockers: ["Client approval pending on checkout flow"],
    tomorrowPlan: ["Complete payment integration", "Start order tracking API"],
    teamMemberId: "USR-003", projectId: "GSX-PRJ-001", createdAt: "2025-06-12T18:00:00Z",
  },
  {
    id: "GSX-RPT-002", date: "2025-06-11T00:00:00Z", hoursWorked: 8.0,
    tasksCompleted: ["Order listing page", "Filter functionality"],
    tasksInProgress: ["Product listing module", "Cart page redesign"],
    blockers: [],
    tomorrowPlan: ["Complete product listing", "Start cart redesign"],
    teamMemberId: "USR-003", projectId: "GSX-PRJ-001", createdAt: "2025-06-11T18:00:00Z",
  },
  {
    id: "GSX-RPT-003", date: "2025-06-10T00:00:00Z", hoursWorked: 6.0,
    tasksCompleted: ["Dashboard analytics", "User profile page"],
    tasksInProgress: ["Order listing page", "Filter functionality"],
    blockers: ["Waiting for design assets from UI team"],
    tomorrowPlan: ["Complete order listing", "Start filter implementation"],
    teamMemberId: "USR-003", projectId: "GSX-PRJ-001", createdAt: "2025-06-10T18:00:00Z",
  },
]

export const approvals: Approval[] = [
  { id: "GSX-APR-001", type: "UI", title: "Homepage Design", description: "Final homepage design with hero section, featured products, and promotional banners", status: "PENDING", approverId: "USR-001", projectId: "GSX-PRJ-001", createdAt: "2025-06-10T00:00:00Z" },
  { id: "GSX-APR-002", type: "FEATURE", title: "Mobile App Login Screen", description: "Login screen with social auth options, biometric support, and guest checkout", status: "APPROVED", approverId: "USR-001", comments: "Looks good, approved with minor text changes", projectId: "GSX-PRJ-001", createdAt: "2025-06-08T00:00:00Z", decidedAt: "2025-06-09T00:00:00Z" },
  { id: "GSX-APR-003", type: "UI", title: "Admin Dashboard UI", description: "Complete admin panel design with analytics, user management, and reports", status: "APPROVED", approverId: "USR-001", comments: "Approved", projectId: "GSX-PRJ-001", createdAt: "2025-06-05T00:00:00Z", decidedAt: "2025-06-06T00:00:00Z" },
  { id: "GSX-APR-004", type: "SCOPE", title: "Multi-vendor Support", description: "Adding multi-vendor marketplace functionality", status: "PENDING", approverId: "USR-001", projectId: "GSX-PRJ-001", createdAt: "2025-06-11T00:00:00Z" },
]

export const invoices: Invoice[] = [
  { id: "GSX-INV-001", invoiceNumber: "GSX-2025-001", type: "GST", amount: 100000, gstAmount: 18000, totalAmount: 118000, dueDate: "2025-05-20T00:00:00Z", status: "PAID", clientId: "GSX-CLI-001", projectId: "GSX-PRJ-001", createdAt: "2025-05-10T00:00:00Z" },
  { id: "GSX-INV-002", invoiceNumber: "GSX-2025-002", type: "GST", amount: 100000, gstAmount: 18000, totalAmount: 118000, dueDate: "2025-06-20T00:00:00Z", status: "SENT", clientId: "GSX-CLI-001", projectId: "GSX-PRJ-001", createdAt: "2025-06-10T00:00:00Z" },
  { id: "GSX-INV-003", invoiceNumber: "GSX-2025-003", type: "PROFORMA", amount: 50000, gstAmount: 9000, totalAmount: 59000, dueDate: "2025-07-05T00:00:00Z", status: "DRAFT", clientId: "GSX-CLI-001", projectId: "GSX-PRJ-001", createdAt: "2025-06-12T00:00:00Z" },
  { id: "GSX-INV-004", invoiceNumber: "GSX-2025-004", type: "GST", amount: 50000, gstAmount: 9000, totalAmount: 59000, dueDate: "2025-05-15T00:00:00Z", status: "OVERDUE", clientId: "GSX-CLI-003", projectId: "GSX-PRJ-003", createdAt: "2025-05-05T00:00:00Z" },
]

export const payments: Payment[] = [
  { id: "GSX-PAY-001", amount: 118000, mode: "Bank Transfer", transactionId: "TXN-20250520-001", date: "2025-05-20T00:00:00Z", status: "PAID", invoiceId: "GSX-INV-001", clientId: "GSX-CLI-001", createdAt: "2025-05-20T00:00:00Z" },
]

export const documents: Document[] = [
  { id: "GSX-DOC-001", name: "Project Agreement.pdf", category: "LEGAL", fileUrl: "/docs/agreement.pdf", version: 1, projectId: "GSX-PRJ-001", uploadedById: "USR-001", createdAt: "2025-05-01T00:00:00Z" },
  { id: "GSX-DOC-002", name: "NDA Document.pdf", category: "LEGAL", fileUrl: "/docs/nda.pdf", version: 1, projectId: "GSX-PRJ-001", uploadedById: "USR-001", createdAt: "2025-05-01T00:00:00Z" },
  { id: "GSX-DOC-003", name: "Wireframes v2.0.pdf", category: "DESIGN", fileUrl: "/docs/wireframes.pdf", version: 2, projectId: "GSX-PRJ-001", uploadedById: "USR-002", createdAt: "2025-05-15T00:00:00Z" },
  { id: "GSX-DOC-004", name: "UI Design Final.fig", category: "DESIGN", fileUrl: "/docs/ui-design.fig", version: 3, projectId: "GSX-PRJ-001", uploadedById: "USR-002", createdAt: "2025-05-30T00:00:00Z" },
  { id: "GSX-DOC-005", name: "Invoice GSX-2025-001.pdf", category: "FINANCE", fileUrl: "/docs/inv-001.pdf", version: 1, projectId: "GSX-PRJ-001", uploadedById: "USR-002", createdAt: "2025-05-10T00:00:00Z" },
  { id: "GSX-DOC-006", name: "Daily Report - June 12.pdf", category: "REPORTS", fileUrl: "/docs/report-0612.pdf", version: 1, projectId: "GSX-PRJ-001", uploadedById: "USR-003", createdAt: "2025-06-12T18:00:00Z" },
  { id: "GSX-DOC-007", name: "API Documentation.pdf", category: "DEVELOPMENT", fileUrl: "/docs/api-docs.pdf", version: 1, projectId: "GSX-PRJ-001", uploadedById: "USR-003", createdAt: "2025-06-10T00:00:00Z" },
]

export const meetings: Meeting[] = [
  { id: "GSX-MTG-001", title: "Project Kickoff", date: "2025-05-05T00:00:00Z", time: "10:00 AM", notes: "Initial project discussion, timeline review, and team introductions", projectId: "GSX-PRJ-001", actionItems: [
    { id: "GSX-AI-001", description: "Finalize project requirements document", owner: "Rahul Sharma", dueDate: "2025-05-10T00:00:00Z", status: "COMPLETED", meetingId: "GSX-MTG-001", createdAt: "2025-05-05T00:00:00Z" },
    { id: "GSX-AI-002", description: "Share brand guidelines and design references", owner: "Nishu Saini", dueDate: "2025-05-08T00:00:00Z", status: "COMPLETED", meetingId: "GSX-MTG-001", createdAt: "2025-05-05T00:00:00Z" },
  ], createdAt: "2025-05-05T00:00:00Z" },
  { id: "GSX-MTG-002", title: "UX/UI Discussion", date: "2025-05-20T00:00:00Z", time: "2:00 PM", notes: "Wireframe review and design feedback", projectId: "GSX-PRJ-001", createdAt: "2025-05-20T00:00:00Z" },
  { id: "GSX-MTG-003", title: "Development Update", date: "2025-06-05T00:00:00Z", time: "11:00 AM", notes: "Sprint review and upcoming milestones", projectId: "GSX-PRJ-001", createdAt: "2025-06-05T00:00:00Z" },
  { id: "GSX-MTG-004", title: "Payment Discussion", date: "2025-06-10T00:00:00Z", time: "3:00 PM", notes: "Invoice review and payment terms", projectId: "GSX-PRJ-001", createdAt: "2025-06-10T00:00:00Z" },
]

export const tickets: Ticket[] = [
  { id: "GSX-TKT-001", ticketNumber: "GSX-TKT-001", title: "App crash on login", description: "Application crashes when user tries to login with Google SSO on Android 14", type: "BUG", status: "IN_PROGRESS", priority: "HIGH", clientId: "GSX-CLI-001", projectId: "GSX-PRJ-001", createdAt: "2025-06-11T00:00:00Z" },
  { id: "GSX-TKT-002", ticketNumber: "GSX-TKT-002", title: "Feature request - Order scheduling", description: "Allow customers to schedule orders for a future date and time", type: "FEATURE", status: "OPEN", priority: "MEDIUM", clientId: "GSX-CLI-001", projectId: "GSX-PRJ-001", createdAt: "2025-06-09T00:00:00Z" },
  { id: "GSX-TKT-003", ticketNumber: "GSX-TKT-003", title: "Unable to download invoice", description: "Invoice PDF download fails with 403 error on Safari browser", type: "TECHNICAL", status: "RESOLVED", priority: "LOW", clientId: "GSX-CLI-001", projectId: "GSX-PRJ-001", createdAt: "2025-06-05T00:00:00Z" },
  { id: "GSX-TKT-004", ticketNumber: "GSX-TKT-004", title: "Payment confirmation not received", description: "Payment was made but confirmation email was not received", type: "BILLING", status: "CLOSED", priority: "MEDIUM", clientId: "GSX-CLI-001", projectId: "GSX-PRJ-001", createdAt: "2025-05-25T00:00:00Z" },
]

export const risks: Risk[] = [
  { id: "GSX-RSK-001", title: "Pending UI Approval", description: "Homepage design approval pending for 5 days, may impact development timeline", level: "HIGH", type: "APPROVAL", projectId: "GSX-PRJ-001", createdAt: "2025-06-10T00:00:00Z" },
  { id: "GSX-RSK-002", title: "Payment Delay", description: "Invoice GSX-2025-002 payment is overdue by 3 days", level: "HIGH", type: "PAYMENT", projectId: "GSX-PRJ-001", createdAt: "2025-06-10T00:00:00Z" },
  { id: "GSX-RSK-003", title: "Third Party Integration", description: "Razorpay integration may take more time due to API changes", level: "MEDIUM", type: "DELAY", projectId: "GSX-PRJ-001", createdAt: "2025-06-11T00:00:00Z" },
]

export const changeRequests: ChangeRequest[] = [
  { id: "GSX-CR-001", title: "Multi-vendor Support", description: "Adding marketplace functionality for multiple sellers", costImpact: 150000, timelineImpact: 30, status: "REQUESTED", requestedById: "USR-001", projectId: "GSX-PRJ-001", createdAt: "2025-06-11T00:00:00Z" },
]

export const deliverables: Deliverable[] = [
  { id: "GSX-DEL-001", name: "Source Code (ZIP)", version: "v1.5", fileUrl: "/deliverables/source-code.zip", status: "PENDING", milestoneId: "GSX-MS-003", projectId: "GSX-PRJ-001", uploadedById: "USR-003", createdAt: "2025-06-12T00:00:00Z" },
  { id: "GSX-DEL-002", name: "Admin Panel Credentials", version: "v1.0", fileUrl: "/deliverables/admin-creds.pdf", status: "APPROVED", milestoneId: "GSX-MS-003", projectId: "GSX-PRJ-001", uploadedById: "USR-003", createdAt: "2025-06-10T00:00:00Z" },
  { id: "GSX-DEL-003", name: "Deployment Guide", version: "v1.0", fileUrl: "/deliverables/deploy-guide.pdf", status: "PENDING", milestoneId: "GSX-MS-004", projectId: "GSX-PRJ-001", uploadedById: "USR-003", createdAt: "2025-06-12T00:00:00Z" },
  { id: "GSX-DEL-004", name: "API Documentation", version: "v1.2", fileUrl: "/deliverables/api-docs.pdf", status: "APPROVED", milestoneId: "GSX-MS-003", projectId: "GSX-PRJ-001", uploadedById: "USR-003", createdAt: "2025-06-10T00:00:00Z" },
  { id: "GSX-DEL-005", name: "User Manual", version: "v1.0", fileUrl: "/deliverables/user-manual.pdf", status: "PENDING", milestoneId: "GSX-MS-005", projectId: "GSX-PRJ-001", uploadedById: "USR-002", createdAt: "2025-06-12T00:00:00Z" },
]

export const notifications: Notification[] = [
  { id: "GSX-NTF-001", title: "UI Design Approved", message: "Homepage design has been approved by the client", type: "IN_APP", read: false, userId: "USR-001", createdAt: "2025-06-12T10:42:00Z" },
  { id: "GSX-NTF-002", title: "Invoice Generated", message: "Invoice GSX-2025-002 has been generated for ₹1,18,000", type: "EMAIL", read: true, userId: "USR-001", createdAt: "2025-06-11T14:30:00Z" },
  { id: "GSX-NTF-003", title: "Daily Report Uploaded", message: "Daily report for June 12 has been uploaded by Developer", type: "IN_APP", read: false, userId: "USR-001", createdAt: "2025-06-12T18:15:00Z" },
  { id: "GSX-NTF-004", title: "Milestone 1 Completed", message: "Discovery milestone has been marked as completed", type: "WHATSAPP", read: true, userId: "USR-001", createdAt: "2025-05-15T16:00:00Z" },
  { id: "GSX-NTF-005", title: "Payment Received", message: "Payment of ₹1,18,000 received for Invoice GSX-2025-001", type: "IN_APP", read: true, userId: "USR-001", createdAt: "2025-05-20T10:00:00Z" },
]

export const auditLogs: AuditLog[] = [
  { id: "GSX-LOG-001", action: "UI Design Approved", userId: "USR-001", entityType: "Approval", entityId: "GSX-APR-003", ipAddress: "192.168.1.100", createdAt: "2025-06-12T10:42:00Z" },
  { id: "GSX-LOG-002", action: "Invoice GSX-2025-002 Generated", userId: "USR-002", entityType: "Invoice", entityId: "GSX-INV-002", ipAddress: "192.168.1.101", createdAt: "2025-06-11T14:30:00Z" },
  { id: "GSX-LOG-003", action: "Daily Report - Day 06 Uploaded", userId: "USR-003", entityType: "Report", entityId: "GSX-RPT-001", ipAddress: "192.168.1.102", createdAt: "2025-06-12T18:15:00Z" },
  { id: "GSX-LOG-004", action: "Milestone 1 Completed", userId: "USR-002", entityType: "Milestone", entityId: "GSX-MS-001", ipAddress: "192.168.1.101", createdAt: "2025-05-15T16:00:00Z" },
  { id: "GSX-LOG-005", action: "Payment of ₹1,18,000 Received", userId: "USR-001", entityType: "Payment", entityId: "GSX-PAY-001", ipAddress: "192.168.1.100", createdAt: "2025-05-20T10:00:00Z" },
]

export const teamMembers: User[] = [
  { id: "USR-002", email: "rahul.sharma@globalservicex.com", name: "Rahul Sharma", role: "PROJECT_MANAGER", createdAt: "2025-01-10T00:00:00Z" },
  { id: "USR-003", email: "ankit.kumar@globalservicex.com", name: "Ankit Kumar", role: "TEAM_MEMBER", createdAt: "2025-01-12T00:00:00Z" },
  { id: "USR-004", email: "priya.patel@globalservicex.com", name: "Priya Patel", role: "TEAM_MEMBER", createdAt: "2025-01-12T00:00:00Z" },
  { id: "USR-005", email: "vikram.singh@globalservicex.com", name: "Vikram Singh", role: "TEAM_MEMBER", createdAt: "2025-01-12T00:00:00Z" },
]
