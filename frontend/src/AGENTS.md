# Frontend Root - React Structure

**Overview**: TypeScript React with Vite, TanStack Query, and Tailwind

## STRUCTURE
```
src/
├── components/                                # Reusable UI components
├── pages/                                    # Route-level components
├── services/                                 # API service functions
├── hooks/                                    # Custom React hooks
├── context/                                  # React context providers
├── types/                                    # TypeScript type definitions
├── utils/                                    # Utility functions
├── lib/                                      # External library configurations
├── App.tsx                                    # Root component
├── main.tsx                                  # Application entry point
└── index.css                                 # Global styles
```

## PATTERNS

### Import Order
```typescript
// 1. React & core libraries
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

// 2. External libraries  
import axios from 'axios';
import { toast } from 'react-toastify';

// 3. Internal imports (@/* alias)
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { tenantService } from '@/services/tenantService';

// 4. Relative imports (same folder)
import './ComponentName.css';
```

### Component Structure
```typescript
// 1. Imports
import { useState } from 'react';
import type { User } from '@/types/User.types';

// 2. Types (component-specific only)
interface UserProfileProps {
  user: User;
  onEdit?: () => void;
}

// 3. Component (named export preferred)
export function UserProfile({ user, onEdit }: UserProfileProps) {
  const [isLoading, setIsLoading] = useState(false);
  
  return <div>...</div>;
}
```

## CONVENTIONS
- Components: PascalCase → UserProfile.tsx
- Hooks: camelCase with use prefix → useAuth.ts
- Types: PascalCase with .types.ts suffix → User.types.ts
- Services: camelCase → tenantService.ts
- Constants: UPPER_SNAKE_CASE → API_ENDPOINTS.ts

## ANTI-PATTERNS (THIS PROJECT)
- Missing TypeScript strict mode
- No proper error boundaries
- Inconsistent naming patterns across directories
- Missing loading states for async operations