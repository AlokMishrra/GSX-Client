export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  PROJECT_MANAGER: 'PROJECT_MANAGER',
  TEAM_MEMBER: 'TEAM_MEMBER',
  CLIENT: 'CLIENT',
} as const

export const PROJECT_STATUSES = ['PLANNING', 'DESIGN', 'DEVELOPMENT', 'TESTING', 'DEPLOYMENT', 'COMPLETED', 'ON_HOLD'] as const

export const TASK_STATUSES = ['PENDING', 'IN_PROGRESS', 'REVIEW', 'COMPLETED'] as const

export const PRIORITY_LEVELS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const

export const MILESTONE_STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'APPROVED'] as const

export const APPROVAL_TYPES = ['UI', 'FEATURE', 'CONTENT', 'BUDGET', 'SCOPE'] as const

export const DOCUMENT_CATEGORIES = ['LEGAL', 'FINANCE', 'DESIGN', 'DEVELOPMENT', 'REPORTS'] as const

export const TICKET_TYPES = ['BUG', 'FEATURE', 'TECHNICAL', 'BILLING'] as const

export const TICKET_STATUSES = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as const

export const RISK_TYPES = ['DELAY', 'APPROVAL', 'PAYMENT', 'SCOPE'] as const

export const INVOICE_TYPES = ['GST', 'PROFORMA', 'RECEIPT'] as const

export const NAV_ITEMS = {
  CLIENT: [
    { label: 'Dashboard', href: '/dashboard', icon: 'LayoutDashboard' },
    { label: 'Projects', href: '/projects', icon: 'FolderKanban' },
    { label: 'Milestones', href: '/milestones', icon: 'Flag' },
    { label: 'Tasks', href: '/tasks', icon: 'CheckSquare' },
    { label: 'Approvals', href: '/approvals', icon: 'CheckCircle' },
    { label: 'Payments', href: '/payments', icon: 'CreditCard' },
    { label: 'Invoices', href: '/invoices', icon: 'FileText' },
    { label: 'Documents', href: '/documents', icon: 'FolderOpen' },
    { label: 'Reports', href: '/reports', icon: 'BarChart3' },
    { label: 'Team', href: '/team', icon: 'Users' },
    { label: 'Communication', href: '/communication', icon: 'MessageSquare' },
    { label: 'Meetings', href: '/meetings', icon: 'Video' },
    { label: 'Tickets', href: '/tickets', icon: 'HeadphonesIcon' },
    { label: 'Deliverables', href: '/deliverables', icon: 'Package' },
    { label: 'Settings', href: '/settings', icon: 'Settings' },
  ],
  PROJECT_MANAGER: [
    { label: 'Dashboard', href: '/pm/dashboard', icon: 'LayoutDashboard' },
    { label: 'Projects', href: '/pm/projects', icon: 'FolderKanban' },
    { label: 'Milestones', href: '/pm/milestones', icon: 'Flag' },
    { label: 'Tasks', href: '/pm/tasks', icon: 'CheckSquare' },
    { label: 'Approvals', href: '/pm/approvals', icon: 'CheckCircle' },
    { label: 'Invoices', href: '/pm/invoices', icon: 'FileText' },
    { label: 'Reports', href: '/pm/reports', icon: 'BarChart3' },
    { label: 'Documents', href: '/pm/documents', icon: 'FolderOpen' },
    { label: 'Communication', href: '/pm/communication', icon: 'MessageSquare' },
    { label: 'Meetings', href: '/pm/meetings', icon: 'Video' },
    { label: 'Tickets', href: '/pm/tickets', icon: 'HeadphonesIcon' },
    { label: 'Settings', href: '/pm/settings', icon: 'Settings' },
  ],
  TEAM_MEMBER: [
    { label: 'Dashboard', href: '/dashboard', icon: 'LayoutDashboard' },
    { label: 'Tasks', href: '/tasks', icon: 'CheckSquare' },
    { label: 'Reports', href: '/reports', icon: 'BarChart3' },
    { label: 'Settings', href: '/settings', icon: 'Settings' },
  ],
  SUPER_ADMIN: [
    { label: 'Dashboard', href: '/admin/dashboard', icon: 'LayoutDashboard' },
    { label: 'Clients', href: '/admin/clients', icon: 'Users' },
    { label: 'Projects', href: '/admin/projects', icon: 'FolderKanban' },
    { label: 'Milestones', href: '/admin/milestones', icon: 'Flag' },
    { label: 'Tasks', href: '/admin/tasks', icon: 'CheckSquare' },
    { label: 'Approvals', href: '/admin/approvals', icon: 'CheckCircle' },
    { label: 'Team', href: '/admin/team', icon: 'Users' },
    { label: 'Invoices', href: '/admin/invoices', icon: 'FileText' },
    { label: 'Documents', href: '/admin/documents', icon: 'FolderOpen' },
    { label: 'Reports', href: '/admin/reports', icon: 'BarChart3' },
    { label: 'Communication', href: '/admin/communication', icon: 'MessageSquare' },
    { label: 'Meetings', href: '/admin/meetings', icon: 'Video' },
    { label: 'Tickets', href: '/admin/tickets', icon: 'HeadphonesIcon' },
    { label: 'Deliverables', href: '/admin/deliverables', icon: 'Package' },
    { label: 'Analytics', href: '/admin/analytics', icon: 'BarChart3' },
    { label: 'Settings', href: '/admin/settings', icon: 'Settings' },
  ],
} as const
