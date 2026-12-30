import { faker } from "@faker-js/faker";

export function generateArticleData() {
  const uniqueSuffix = Date.now();

  return {
    title: `Test Article ${uniqueSuffix}`,
    description: `Test description ${uniqueSuffix}`,
    body: `Test body content for article ${uniqueSuffix}`,
    tags: ["automation", "playwright"],
  };
}

export function generateUserData() {
  const userName = `user${faker.string.alphanumeric(10).toLowerCase()}`;

  return {
    userName,
    email: `${userName}@example.com`,
    password: faker.internet.password({ length: 12 }),
  };
}
