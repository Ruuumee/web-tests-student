# UI тесты Testboard

Учебный проект школы QA Авито на **JavaScript и Playwright Test** для сайта [Testboard](https://testboard.avito.com/).

## Что проверяют тесты
 
Тесты лежат в `tests/practice/login.spec.js`:
 
| Тест | Что делает | Страница |
| --- | --- | --- |
| Пустая форма показывает две ошибки | Открывает форму входа, отправляет её пустой и проверяет «Email обязателен» и «Пароль обязателен» | гость (`page`) |
| Вход через API: в профиле виден email | Входит через API, открывает профиль через меню пользователя и проверяет email учебного аккаунта | авторизованный пользователь (`authedPage`) |
 
Тесты независимы: каждый запускается в новом контексте браузера и не использует состояние другого.

## Подготовка

1. Установите [Node.js](https://nodejs.org/en/download) версии 22.15 или новее и [Git](https://git-scm.com/downloads). Используйте WebStorm или VS Code.
2. На странице [qa-course-avito/web-tests-student](https://github.com/qa-course-avito/web-tests-student) нажмите **Fork**, выберите свой аккаунт и затем **Create fork**.
3. В своём форке нажмите **Code** и скопируйте HTTPS-адрес. Клонируйте именно свой репозиторий:

```bash
git clone https://github.com/YOUR_GITHUB_LOGIN/web-tests-student.git
cd web-tests-student
npm ci
npx playwright install chromium
```

3. Создайте файл `.env` для теста профиля: скопируйте `.env.example` и заполните данныеми аккаунта Testboard.

## Запуск и отладка

```bash
# Все тесты проекта
npm test

# Запуск с видимым браузером
npm test -- --headed

# Пошаговая отладка в Playwright Inspector
npm test -- --debug

# Интерактивный режим Playwright
npm test -- --ui

# Открыть HTML-отчёт после запуска
npm run report


# Все тесты практики
npm test -- tests/practice
 
# Один тест по имени
npm test -- tests/practice -g 'пустая форма'
npm test -- tests/practice -g 'вход через API'
 
# Проверка независимости: набор три раза подряд
npm test -- tests/practice --repeat-each=3
 
# HTML-отчёт
npm run report
```

## Сохранение работы

После выполнения задания проверьте состав изменений, создайте коммит и отправьте его в свой форк:

```bash
git status
git add tests/empty-login.spec.js
git commit -m "Add first UI test"
git push origin main
git rev-parse HEAD
```

В Git не должны попадать .env, пароли, токены, сохранённые сессии, node_modules и результаты запусков. Перед отправкой проверяйте `git diff --cached`.

## Полезные ссылки

- [Playwright на JavaScript](https://playwright.dev/docs/intro)
- [Локаторы](https://playwright.dev/docs/locators)
- [Проверки expect](https://playwright.dev/docs/test-assertions)
- [Page Object — к практике по архитектуре](https://playwright.dev/docs/pom)
- [Спецификация API Testboard — к лабораторной](https://testboard.avito.com/docs/swagger.json)
- [Как сделать форк репозитория](https://docs.github.com/en/pull-requests/how-tos/work-with-forks/fork-a-repo)

## Лабораторная работа

| Файл | Сценарии |
| --- | --- |
| `tests/create/create-ad.spec.js` | публикация (позитивный); пустая форма, цена выше максимума, количество выше максимума, гостевой доступ (негативные) |
| `tests/favorites/favorites.spec.js` | пустое избранное, добавление, сохранение после обновления, удаление (позитивные); поиск без совпадений (негативный) |

Для запуска нужен `.env` с `E2E_USER_EMAIL` и `E2E_USER_PASSWORD`. Объявления для тестов создаются через API и удаляются после каждого теста, в том числе упавшего.

```bash
npm ci
npx playwright install chromium
npx playwright test tests/create tests/favorites --repeat-each=3
npx playwright test
npx playwright show-report
```

Trace упавшего теста открывается из HTML-отчёта.
