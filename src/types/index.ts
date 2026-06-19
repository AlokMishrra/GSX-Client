export type UserRole = 'SUPER_ADMIN' | 'PROJECT_MANAGER' | 'TEAM_MEMBER' | 'CLIENT'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  avatar?: string
  phone?: string
  createdAt: string
}

export interface Client {
  id: string
  companyName: string
  email?: string
  phone?: string
  gstNumber?: string
  address?: string
  city?: string
  state?: string
  country?: string
  pincode?: string
  userId: string
  user?: User
  createdAt: string
}

export type ProjectStatus = 'PLANNING' | 'DESIGN' | 'DEVELOPMENT' | 'TESTING' | 'DEPLOYMENT' | 'COMPLETED' | 'ON_HOLD'

export interface Project {
  id: string
  name: string
  type: string
  description: string
  status: ProjectStatus
  startDate: string
  endDate: string
  estimatedDelivery: string
  progress: number
  clientId: string
  projectManagerId: string
  projectManager?: User
  milestones?: Milestone[]
  createdAt: string
}

export type MilestoneStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'APPROVED'

export interface Milestone {
  id: string
  name: string
  description: string
  dueDate: string
  completionPercent: number
  status: MilestoneStatus
  projectId: string
  deliverables?: Deliverable[]
  createdAt: string
}

export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'REVIEW' | 'COMPLETED'
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'

export interface Task {
  id: string
  name: string
  description: string
  status: TaskStatus
  priority: Priority
  startDate: string
  dueDate: string
  projectId: string
  milestoneId?: string
  assignedToId?: string
  assignedTo?: User
  createdAt: string
}

export interface DailyReport {
  id: string
  date: string
  hoursWorked: number
  tasksCompleted: string[]
  tasksInProgress: string[]
  blockers: string[]
  tomorrowPlan: string[]
  teamMemberId: string
  teamMember?: User
  projectId: string
  createdAt: string
}

export type ApprovalType = 'UI' | 'FEATURE' | 'CONTENT' | 'BUDGET' | 'SCOPE'
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface Approval {
  id: string
  type: ApprovalType
  title: string
  description: string
  status: ApprovalStatus
  comments?: string
  approverId: string
  approver?: User
  projectId: string
  createdAt: string
  decidedAt?: string
}

export type InvoiceType = 'GST' | 'PROFORMA' | 'RECEIPT'
export type InvoiceStatus = 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE'

export interface Invoice {
  id: string
  invoiceNumber: string
  type: InvoiceType
  amount: number
  gstAmount: number
  totalAmount: number
  dueDate: string
  status: InvoiceStatus
  clientId: string
  projectId: string
  createdAt: string
}

export interface Payment {
  id: string
  amount: number
  mode: string
  transactionId: string
  date: string
  status: 'PAID' | 'PARTIAL' | 'OVERDUE' | 'PENDING'
  invoiceId: string
  clientId: string
  createdAt: string
}

export type DocumentCategory = 'LEGAL' | 'FINANCE' | 'DESIGN' | 'DEVELOPMENT' | 'REPORTS'
export type DocumentStatus = 'REQUESTED' | 'UPLOADED' | 'APPROVED' | 'REJECTED'

export interface Document {
  id: string
  name: string
  category: DocumentCategory
  fileUrl: string
  version: number
  projectId: string
  uploadedById: string
  uploadedBy?: User
  status?: DocumentStatus
  requestedBy?: string
  description?: string
  rejectionReason?: string
  createdAt: string
}

export interface Meeting {
  id: string
  title: string
  date: string
  time: string
  recording?: string
  notes?: string
  projectId: string
  actionItems?: ActionItem[]
  createdAt: string
}

export interface ActionItem {
  id: string
  description: string
  owner: string
  dueDate: string
  status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED'
  meetingId: string
  createdAt: string
}

export type TicketType = 'BUG' | 'FEATURE' | 'TECHNICAL' | 'BILLING'
export type TicketStatus = 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'

export interface Ticket {
  id: string
  ticketNumber: string
  title: string
  description: string
  type: TicketType
  status: TicketStatus
  priority: Priority
  clientId: string
  projectId: string
  createdAt: string
}

export interface Risk {
  id: string
  title: string
  description: string
  level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  type: 'DELAY' | 'APPROVAL' | 'PAYMENT' | 'SCOPE'
  projectId: string
  createdAt: string
}

export interface ChangeRequest {
  id: string
  title: string
  description: string
  costImpact: number
  timelineImpact: number
  status: 'REQUESTED' | 'REVIEWED' | 'ESTIMATED' | 'APPROVED' | 'IMPLEMENTED'
  requestedById: string
  projectId: string
  createdAt: string
}

export interface Deliverable {
  id: string
  name: string
  version: string
  fileUrl: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  milestoneId: string
  projectId: string
  uploadedById: string
  uploadedBy?: User
  createdAt: string
}

export interface Notification {
  id: string
  title: string
  message: string
  type: 'EMAIL' | 'WHATSAPP' | 'IN_APP'
  read: boolean
  userId: string
  createdAt: string
}

export interface AuditLog {
  id: string
  action: string
  userId: string
  user?: User
  entityType: string
  entityId: string
  ipAddress: string
  createdAt: string
}

export interface Feedback {
  id: string
  rating: number
  review?: string
  suggestion?: string
  npsScore: number
  clientId: string
  projectId: string
  createdAt: string
}

export interface Message {
  id: string
  channel: string
  userId: string
  userName: string
  userRole: string
  content: string
  createdAt: string
}

export interface ProjectTeam {
  id: string
  projectId: string
  userId: string
  role: string
  assignedAt: string
}

export interface DashboardStats {
  totalProjects: number
  activeProjects: number
  completedProjects: number
  delayedProjects: number
  totalRevenue: number
  pendingRevenue: number
  monthlyRevenue: number
  pendingApprovals: number
  openTickets: number
  upcomingDeliverables: number
}
