# Rick & Morty Router Practice App — Auth via Context API

Учебное приложение для закрепления **React Router (Data Router)** и **React Context API** на примере вселенной **Rick & Morty**.
Данные загружаются из **Rick & Morty API**:

- https://rickandmortyapi.com/api/character
- https://rickandmortyapi.com/api/location
- https://rickandmortyapi.com/api/episode

## Что добавлено в рамках задачи

- ✅ Страница **Login** (`/login`) на базе компонентов из задания по формам (`Signin`, `Input`, `Wrapper`)
- 🔒 Приватные маршруты:
  - страница категории `/:category`
  - детальная страница `/:category/:id`
- ↩️ Redirect после авторизации на исходный URL (с сохранением `pathname + search`, например `?sort=asc`)
- 🚪 Logout в Navbar (сбрасывает авторизацию и переводит на `/login`)
- 💾 Авторизация хранится в `localStorage` (`isAuthenticated`), управление — через **Context API**
- 🧩 **Lazy loading страниц**: все страницы загружаются через `React.lazy()` + `Suspense` (fallback UI на время загрузки)
- 🧯 **Error Boundary**: классовый компонент, оборачивает только контент приложения (Navbar всегда доступен)
- ♾️ **Infinite Scroll** для `characters / locations / episodes`: `IntersectionObserver` подгружает следующую страницу и добавляет элементы в конец списка

## Использовано

- React `19.x` (современный синтаксис контекста + `use()`)
- React Router DOM `7.x`
- `Outlet`, `Navigate`, `useLocation`, `useNavigate`
- `React.lazy()` + кастомный `lazyImport` (ленивая загрузка страниц)
- `Suspense` (fallback UI)
- `Error Boundary` (class component, reset при навигации)
- `IntersectionObserver` (infinite scroll)
- `AbortController` (отмена запросов при размонтировании/смене параметров)

## Роуты

### Public

- `/` — Home
- `/login` — Login
- `/404` — NotFound
- `*` — NotFound

### Private (только после логина)

- `/:category` — Category page
- `/:category/:id` — Detail page

## Как работает авторизация

- `AuthProvider` хранит `isAuthenticated` в контексте и синхронизируется с `localStorage`
- `RequireAuth` защищает приватные маршруты:
  - если пользователь не авторизован → редирект на `/login`
  - сохраняет исходный маршрут в `location.state.from`
- После логина происходит редирект обратно на исходный URL (включая query-параметры)

## Возможности ([reactRouterV6Task1](https://github.com/l893/reactRouterV6Task1)) (остались)

- Главная страница с приветствием
- Навигация доступна на всех страницах (Navbar в Layout)
- Страницы категорий: Characters / Locations / Episodes
- Детальная страница элемента
- 404 страница + ссылка на главную
- Сортировка по дате создания (ASC/DESC) через query-параметр `?sort=asc|desc`
- Сохранение query-параметров при переходе на детальную страницу и при возврате “Back to list”

## Manual check (quick QA)

1. **Гость → приватная категория**
   - Открой: `/characters?sort=asc`
   - ✅ должен произойти редирект на `/login`

2. **Логин с пустыми полями**
   - На `/login` нажми “Войти” с пустыми полями
   - ✅ остаёшься на `/login`, показываются ошибки, `isAuthenticated` не становится `true`

3. **Логин → возврат на исходный URL (с сохранением `?sort=`)**
   - Введи email/password и нажми “Войти”
   - ✅ должен вернуть на `/characters?sort=asc`

4. **Гость → приватная детальная**
   - Открой: `/characters/1`
   - ✅ редирект на `/login`
   - После логина:
   - ✅ возврат на `/characters/1` (или точный URL, с которого пришёл)

5. **Авторизованный → /login**
   - Будучи авторизованным, открой `/login`
   - ✅ должен перекинуть на сохранённый redirect (обычно `/`)

6. **Logout**
   - Нажми `Logout` в Navbar
   - ✅ переход на `/login`
   - ✅ приватные роуты снова недоступны (редиректят на `/login`)

7. **Infinite Scroll**
   - Открой `/characters`, прокрути вниз
   - ✅ при приближении к концу списка автоматически подгружается следующая страница
   - ✅ новые элементы добавляются в конец списка
   - ✅ подгрузка прекращается, когда страниц больше нет

## Структура (кратко)

- `src/app/` — layout, router, error boundary, fallbacks
- `src/auth/` — контекст и провайдер авторизации, guard `RequireAuth`, localStorage storage
- `src/pages/` — страницы (home/category/detail/login/not-found)
- `src/components/` — Navbar, SortControls
- `src/components/auth/` — UI-компоненты формы логина (`Signin/Input/Wrapper`)
- `src/services/` — доступ к данным через API (`fetchCategoryPage`, `fetchItemById`)
- `src/constants/` — общие константы (категории, ключ localStorage и т.д.)
- `src/helpers/` — `lazyImport` + fallback-компоненты

## Запуск

```bash
npm install
npm run dev
```
