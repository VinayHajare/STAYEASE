# React Components - UI Library

**Overview**: Reusable React components with TypeScript and Tailwind

## STRUCTURE
```
components/
├── ui/                                       # Base UI components
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Modal.tsx
│   └── Card.tsx
├── forms/                                    # Form components
│   ├── TenantForm.tsx
│   ├── PropertyForm.tsx
│   └── LoginForm.tsx
├── layout/                                   # Layout components
│   ├── Header.tsx
│   ├── Sidebar.tsx
│   └── Footer.tsx
└── features/                                 # Feature-specific components
    ├── TenantCard.tsx
    ├── PropertyList.tsx
    └── PaymentStatus.tsx
```

## PATTERNS

### Base Component Template
```typescript
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
}

export function Button({ 
  variant = 'primary', 
  size = 'md', 
  disabled = false, 
  children, 
  onClick 
}: ButtonProps) {
  const baseClasses = 'font-medium rounded-lg transition-colors';
  
  const variantClasses = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-900',
    danger: 'bg-red-600 hover:bg-red-700 text-white'
  };
  
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  };
  
  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]}`}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
```

### Naming Conventions
- Components: PascalCase → Button.tsx, TenantCard.tsx
- Props interfaces: ComponentProps → ButtonProps
- Export: named exports preferred

### Styling
- Tailwind classes for styling
- Consistent variant/size patterns
- Responsive design with Tailwind breakpoints
- Accessibility: proper ARIA attributes

## ANTI-PATTERNS (THIS PROJECT)
- Components with inline styles instead of Tailwind
- Missing prop validation with TypeScript
- No accessibility attributes
- Components doing business logic (move to hooks)

## STATE MANAGEMENT
- Local state with useState/useReducer
- Server state with TanStack Query
- Global state with Zustand
- Form state with react-hook-form