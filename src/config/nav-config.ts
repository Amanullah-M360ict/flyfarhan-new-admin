import { NavGroup } from "@/types";

/**
 * Navigation configuration with RBAC support
 *
 * This configuration is used for both the sidebar navigation and Cmd+K bar.
 * Items are organized into groups, each rendered with a SidebarGroupLabel.
 *
 * RBAC Access Control:
 * Each navigation item can have an `access` property that controls visibility
 * based on permissions, plans, features, roles, and organization context.
 *
 * Examples:
 *
 * 1. Require organization:
 *    access: { requireOrg: true }
 *
 * 2. Require specific permission:
 *    access: { requireOrg: true, permission: 'org:teams:manage' }
 *
 * 3. Require specific plan:
 *    access: { plan: 'pro' }
 *
 * 4. Require specific feature:
 *    access: { feature: 'premium_access' }
 *
 * 5. Require specific role:
 *    access: { role: 'admin' }
 *
 * 6. Multiple conditions (all must be true):
 *    access: { requireOrg: true, permission: 'org:teams:manage', plan: 'pro' }
 *
 * Note: The `visible` function is deprecated but still supported for backward compatibility.
 * Use the `access` property for new items.
 */
export const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [
      {
        title: "Dashboard",
        url: "/dashboard/overview",
        icon: "dashboard",
        isActive: false,
        shortcut: ["d", "d"],
        items: [],
      },
    ],
  },
  {
    label: "B2B",
    icon: "teams",
    collapsible: true,
    defaultOpen: false,
    items: [
      {
        title: "B2B Flight Bookings",
        url: "/dashboard/flight-booking",
        icon: "plane",
        isActive: false,
        items: [],
        access: { permission: "B2B - Flight Booking" },
      },
      {
        title: "Manual Flight Booking",
        url: "/dashboard/flight-booking/manual-booking",
        icon: "add",
        isActive: false,
        items: [],
        access: { permission: "B2B - Flight Booking" },
      },
      {
        title: "Failed Flight Bookings",
        url: "/dashboard/flight-booking/failed",
        icon: "alertCircle",
        isActive: false,
        items: [],
        access: { permission: "B2B - Flight Booking" },
      },
      {
        title: "Refund, Reissue & Void",
        url: "/dashboard/refund-reissue-void",
        icon: "plane",
        isActive: false,
        items: [],
        access: { permission: "B2B - Refund Reissue Void" },
      },
      {
        title: "Agencies",
        url: "/dashboard/agency",
        icon: "teams",
        isActive: false,
        items: [],
        access: { permission: "B2B - Agency" },
      },
      {
        title: "Overdraft Requests",
        url: "/dashboard/overdraft-requests",
        icon: "billing",
        isActive: false,
        items: [],
        access: { permission: "B2B - Overdraft Requests" },
      },
      {
        title: "Agency Overdrafts",
        url: "/dashboard/agency-overdraft",
        icon: "billing",
        isActive: false,
        items: [],
        access: { permission: "B2B - Agency Overdrafts" },
      },
      {
        title: "Hotel Bookings",
        url: "/dashboard/hotel-booking",
        icon: "billing",
        isActive: false,
        items: [],
        access: { permission: "B2B - Hotel Booking" },
      },
      {
        title: "Search History",
        url: "/dashboard/search-history",
        icon: "search",
        isActive: false,
        items: [],
        access: { permission: "B2B - Search History" },
      },
      {
        title: "Agency Invoice",
        url: "/dashboard/agency-invoice",
        icon: "billing",
        isActive: false,
        items: [],
        access: { permission: "B2B - Agency Invoice" },
      },
    ],
  },
  {
    label: "B2C",
    icon: "user",
    collapsible: true,
    defaultOpen: false,
    items: [
      {
        title: "Flight Bookings",
        url: "/dashboard/b2c-flight-booking",
        icon: "plane",
        isActive: false,
        items: [],
        access: { permission: "B2C - Flight Booking" },
      },
    ],
  },
  {
    label: "Group Fare Management",
    icon: "plane",
    collapsible: true,
    defaultOpen: false,
    items: [
      {
        title: "Group Fare List",
        url: "/dashboard/group-fare-list?status=true",
        icon: "list",
        isActive: false,
        items: [],
        access: { permission: "Group Fare - View Group Fare" },
      },
      {
        title: "New Group Fare",
        url: "/dashboard/group-fare-add",
        icon: "add",
        isActive: false,
        items: [],
        access: { permission: "Group Fare - New Group Fare" },
      },
      {
        title: "Booking Hold",
        url: "/dashboard/booking-hold",
        icon: "history",
        isActive: false,
        items: [],
        access: { permission: "Group Fare - Booking Hold" },
      },
      {
        title: "All Bookings",
        url: "/dashboard/group-fare-all-bookings",
        icon: "book",
        isActive: false,
        items: [],
        access: { permission: "Group Fare - All Bookings" },
      },
      {
        title: "Group Countries",
        url: "/dashboard/group-country",
        icon: "list",
        isActive: false,
        items: [],
        access: { permission: "Configuration - Group Country" },
      },
      {
        title: "Group Flights",
        url: "/dashboard/group-flights",
        icon: "plane",
        isActive: false,
        items: [],
        access: { permission: "Group Fare - Group Fare Setting" },
      },
    ],
  },
  { label: "", items: [{ title: "Booking Support", url: "/dashboard/booking-support", icon: "chat", isActive: false, items: [], access: { permission: "Booking Support" } }] },
  {
    label: "Accounts & Deposits",
    icon: "billing",
    collapsible: true,
    defaultOpen: false,
    items: [
      {
        title: "Accounts",
        url: "/dashboard/accounts",
        icon: "billing",
        isActive: false,
        items: [],
        access: { permission: "Account & Deposits - Accounts" },
      },
      {
        title: "Deposit Requests",
        url: "/dashboard/deposit-request",
        icon: "billing",
        isActive: false,
        items: [],
        access: { permission: "Account & Deposits - Deposit Request" },
      },
      {
        title: "Online Deposits",
        url: "/dashboard/online-pay",
        icon: "billing",
        isActive: false,
        items: [],
        access: { permission: "Account & Deposits - Online Deposit" },
      },
    ],
  },
  {
    label: "Ledger",
    icon: "book",
    collapsible: true,
    defaultOpen: false,
    items: [
      {
        title: "Agency Ledger",
        url: "/dashboard/transaction-history",
        icon: "book",
        isActive: false,
        items: [],
        access: { permission: "Ledger - Agency Ledger" },
      },
      {
        title: "Partial Ledger",
        url: "/dashboard/partials",
        icon: "book",
        isActive: false,
        items: [],
        access: { permission: "Partial Ledger" },
      },
    ],
  },
  {
    label: "Report",
    icon: "book",
    collapsible: true,
    defaultOpen: false,
    items: [
      {
        title: "B2B Sales Report",
        url: "/dashboard/report/b2b/sales",
        icon: "book",
        isActive: false,
        items: [],
        access: { permission: "Reports - B2B Sales Report" },
      },
      {
        title: "Group Fare Sales Report",
        url: "/dashboard/report/b2b/sales?report=group-fare",
        icon: "book",
        isActive: false,
        items: [],
        access: { permission: "Reports - Group Fare Sales Report" },
      },
    ],
  },
  {
    label: "Configuration",
    icon: "settings",
    collapsible: true,
    defaultOpen: false,
    items: [{ title: "Commission Set", url: "/dashboard/commission-set-list", icon: "settings", isActive: false, items: [], access: { permission: "Configuration - Commission Set" } }],
  },
  // {
  //   label: '',
  //   items: [
  //     {
  //       title: 'Workspaces',
  //       url: '/dashboard/workspaces',
  //       icon: 'workspace',
  //       isActive: false,
  //       items: []
  //     },
  //     {
  //       title: 'Teams',
  //       url: '/dashboard/workspaces/team',
  //       icon: 'teams',
  //       isActive: false,
  //       items: [],
  //       access: { requireOrg: true }
  //     },
  //     {
  //       title: 'Product',
  //       url: '/dashboard/product',
  //       icon: 'product',
  //       shortcut: ['p', 'p'],
  //       isActive: false,
  //       items: []
  //     },
  //     {
  //       title: 'Users',
  //       url: '/dashboard/users',
  //       icon: 'teams',
  //       shortcut: ['u', 'u'],
  //       isActive: false,
  //       items: []
  //     },
  //     {
  //       title: 'Kanban',
  //       url: '/dashboard/kanban',
  //       icon: 'kanban',
  //       shortcut: ['k', 'k'],
  //       isActive: false,
  //       items: []
  //     },
  //     {
  //       title: 'Chat',
  //       url: '/dashboard/chat',
  //       icon: 'chat',
  //       shortcut: ['c', 'c'],
  //       isActive: false,
  //       items: []
  //     },
  //     {
  //       title: 'AI Chat',
  //       url: '/dashboard/ai-chat',
  //       icon: 'sparkles',
  //       shortcut: ['a', 'i'],
  //       isActive: false,
  //       items: []
  //     }
  //   ]
  // },
  // {
  //   label: 'Elements',
  //   items: [
  //     {
  //       title: 'Forms',
  //       url: '#',
  //       icon: 'forms',
  //       isActive: true,
  //       items: [
  //         {
  //           title: 'Basic Form',
  //           url: '/dashboard/forms/basic',
  //           icon: 'forms',
  //           shortcut: ['f', 'f']
  //         },
  //         {
  //           title: 'Multi-Step Form',
  //           url: '/dashboard/forms/multi-step',
  //           icon: 'forms'
  //         },
  //         {
  //           title: 'Sheet & Dialog',
  //           url: '/dashboard/forms/sheet-form',
  //           icon: 'forms'
  //         },
  //         {
  //           title: 'Advanced Patterns',
  //           url: '/dashboard/forms/advanced',
  //           icon: 'forms'
  //         }
  //       ]
  //     },
  //     {
  //       title: 'React Query',
  //       url: '/dashboard/react-query',
  //       icon: 'code',
  //       isActive: false,
  //       items: []
  //     },
  //     {
  //       title: 'Icons',
  //       url: '/dashboard/elements/icons',
  //       icon: 'palette',
  //       isActive: false,
  //       items: []
  //     },
  //     {
  //       title: 'Error & Empty States',
  //       url: '/dashboard/elements/states',
  //       icon: 'warning',
  //       isActive: false,
  //       items: []
  //     }
  //   ]
  // },
  // {
  //   label: '',
  //   items: [
  //     {
  //       title: 'Pro',
  //       url: '#',
  //       icon: 'pro',
  //       isActive: false,
  //       items: [
  //         {
  //           title: 'Exclusive',
  //           url: '/dashboard/exclusive',
  //           icon: 'exclusive',
  //           shortcut: ['e', 'e']
  //         }
  //       ]
  //     },
  //     {
  //       title: 'Account',
  //       url: '#',
  //       icon: 'account',
  //       isActive: true,
  //       items: [
  //         {
  //           title: 'Notifications',
  //           url: '/dashboard/notifications',
  //           icon: 'notification',
  //           shortcut: ['n', 'n']
  //         },
  //         {
  //           title: 'Settings',
  //           url: '/dashboard/settings',
  //           icon: 'settings',
  //           shortcut: ['s', 's']
  //         },
  //         {
  //           title: 'Billing',
  //           url: '/dashboard/billing',
  //           icon: 'billing',
  //           shortcut: ['b', 'b'],
  //           access: { requireOrg: true }
  //         }
  //       ]
  //     }
  //   ]
  // }
];
