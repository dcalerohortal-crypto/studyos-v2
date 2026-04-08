# StudyOS - Sistema de estudio con IA para estudiantes de ESO y Bachillerato

## Stack
- React 18 + TypeScript
- Vite (bundler)
- localStorage (persistencia)
- KaTeX (fórmulas matemáticas)
- React Router (navegación)

## Características
1. Cuadernos por asignatura (FyQ, Biología, Historia, Matemáticas, Lengua, Inglés)
2. Sistema XP con niveles, rachas y bonificaciones
3. Guía de estudio inteligente con IA (gemini-2.5-flash)
4. Sistema de fotos (4 opciones: plan, practicar, corregir, explicar)
5. Memoria por cuaderno con búsqueda y filtros
6. Chat socrático por asignatura con KaTeX
7. Tema dark/light con persistencia
8. Sistema Life RPG (stats, XP total)
9. PWA-ready con manifest

## Uso
```bash
npm install
npm run dev
```

## API de IA
Configurar API key de Gemini en variables de entorno:
VITE_GEMINI_API_KEY=tu_api_key