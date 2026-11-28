/**
 * Fictional development-only users for offline frontend prototyping.
 * Active ONLY when VITE_USE_MOCK_AUTH=true.
 * 
 * NOTE: These are fictional test identities only.
 * No real employee names, emails, phone numbers, or credentials.
 */

export interface MockFacility {
  id: number
  name: string
}

export interface MockUser {
  id: string
  name: string
  contact: string
  password: string
  roleContext: string
  facilities: MockFacility[]
  groups: string[]
}

export const DEV_USERS: MockUser[] = [
  {
    id: 'usr-dev-001',
    name: 'Dr. Arvind Sharma',
    contact: '9999900001',
    password: 'Dev@123',
    roleContext: 'Facility Owner / Admin',
    facilities: [
      { id: 101, name: 'Welldone Central Hospital' },
      { id: 102, name: 'Welldone Express Clinic' },
    ],
    groups: ['Admin Group', 'Doctor Group'],
  },
  {
    id: 'usr-dev-002',
    name: 'Dr. Priya Nair',
    contact: '9999900002',
    password: 'Dev@123',
    roleContext: 'Doctor',
    facilities: [
      { id: 101, name: 'Welldone Central Hospital' },
    ],
    groups: ['Doctor Group'],
  },
  {
    id: 'usr-dev-003',
    name: 'Ramesh Kumar',
    contact: '9999900003',
    password: 'Dev@123',
    roleContext: 'Receptionist',
    facilities: [
      { id: 101, name: 'Welldone Central Hospital' },
    ],
    groups: ['Reception Group'],
  },
  {
    id: 'usr-dev-004',
    name: 'Suman Verma',
    contact: '9999900004',
    password: 'Dev@123',
    roleContext: 'Unassigned Practitioner',
    facilities: [],
    groups: [],
  },
]
