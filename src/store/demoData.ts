import { Habit } from '../models/Habit'

export const demoHabits: Habit[] = [
  {
    id: 'demo-running',
    name: 'Correr 2 km',
    color: '#6C63FF',
    daysOfWeek: ['monday', 'wednesday', 'friday'],
    createdAt: '2025-01-01T00:00:00.000Z',
    status: 'active'
  },
  {
    id: 'demo-italian',
    name: 'Estudar italiano',
    color: '#FF8A65',
    daysOfWeek: [
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
      'sunday'
    ],
    createdAt: '2025-01-01T00:00:00.000Z',
    status: 'active'
  },
  {
    id: 'demo-reading',
    name: 'Ler 20 páginas',
    color: '#4CAF50',
    daysOfWeek: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
    createdAt: '2025-01-01T00:00:00.000Z',
    status: 'active'
  },
  {
    id: 'demo-vegetables',
    name: 'Comer legumes',
    color: '#F4B942',
    daysOfWeek: [
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
      'sunday'
    ],
    createdAt: '2025-01-01T00:00:00.000Z',
    status: 'active'
  },
  {
    id: 'demo-gym',
    name: 'Ir à academia',
    color: '#42A5F5',
    daysOfWeek: ['tuesday', 'thursday', 'saturday'],
    createdAt: '2025-01-01T00:00:00.000Z',
    status: 'active'
  }
]
