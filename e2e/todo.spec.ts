import { test, expect } from "@playwright/test";

// DBを共有するため直列実行
test.describe.configure({ mode: "serial" });

test.beforeEach(async ({ page }) => {
  // APIで全件削除して毎テスト初期状態にする
  await page.request.delete("http://localhost:8000/api/todos");
  await page.goto("/");
  await page.waitForSelector("form");
  // 空状態が反映されるまで待つ
  await expect(
    page.getByText("Todoがありません。上の入力欄から追加してください。")
  ).toBeVisible();
});

test.describe("Todoの追加", () => {
  test("入力して追加ボタンでTodoが追加される", async ({ page }) => {
    await page.getByLabel("新しいTodoを追加").fill("牛乳を買う");
    await page.getByRole("button", { name: "追加" }).click();

    await expect(page.getByText("牛乳を買う")).toBeVisible();
  });

  test("Enterキーで追加できる", async ({ page }) => {
    await page.getByLabel("新しいTodoを追加").fill("本を読む");
    await page.getByLabel("新しいTodoを追加").press("Enter");

    await expect(page.getByText("本を読む")).toBeVisible();
  });

  test("空文字では追加されない", async ({ page }) => {
    await page.getByLabel("新しいTodoを追加").fill("  ");
    await page.getByLabel("新しいTodoを追加").press("Enter");

    await expect(
      page.getByText("Todoがありません。上の入力欄から追加してください。")
    ).toBeVisible();
  });

  test("追加後に入力欄がクリアされる", async ({ page }) => {
    const input = page.getByLabel("新しいTodoを追加");
    await input.fill("テスト");
    await page.getByRole("button", { name: "追加" }).click();

    await expect(input).toHaveValue("");
  });
});

test.describe("Todoの完了トグル", () => {
  test("未完了→完了にトグルできる", async ({ page }) => {
    await page.getByLabel("新しいTodoを追加").fill("掃除する");
    await page.getByRole("button", { name: "追加" }).click();

    await page.getByRole("button", { name: "完了にする" }).click();

    // 完了するとline-throughクラスが付く
    const todoText = page.getByText("掃除する");
    await expect(todoText).toHaveClass(/line-through/);
  });

  test("完了→未完了に戻せる", async ({ page }) => {
    await page.getByLabel("新しいTodoを追加").fill("掃除する");
    await page.getByRole("button", { name: "追加" }).click();

    await page.getByRole("button", { name: "完了にする" }).click();
    await page.getByRole("button", { name: "未完了にする" }).click();

    const todoText = page.getByText("掃除する");
    await expect(todoText).not.toHaveClass(/line-through/);
  });
});

test.describe("Todoの削除", () => {
  test("削除ボタンでTodoが消える", async ({ page }) => {
    await page.getByLabel("新しいTodoを追加").fill("消すタスク");
    await page.getByRole("button", { name: "追加" }).click();

    // ホバーで削除ボタンが表示される
    const todoItem = page.getByRole("listitem").filter({ hasText: "消すタスク" });
    await todoItem.hover();
    await todoItem.getByLabel("削除").click();

    await expect(page.getByText("消すタスク")).not.toBeVisible();
  });
});

test.describe("フィルター", () => {
  test.beforeEach(async ({ page }) => {
    // 2つ追加し、1つを完了にする
    await page.getByLabel("新しいTodoを追加").fill("やること");
    await page.getByRole("button", { name: "追加" }).click();
    await expect(page.getByText("やること")).toBeVisible();

    await page.getByLabel("新しいTodoを追加").fill("おわったこと");
    await page.getByRole("button", { name: "追加" }).click();
    await expect(page.getByText("おわったこと")).toBeVisible();

    // 2番目を完了にする
    const todoItem = page.getByRole("listitem").filter({ hasText: "おわったこと" });
    await todoItem.getByLabel("完了にする").click();
    // 完了状態（line-through）になるまで待つ
    await expect(todoItem.locator("span")).toHaveClass(/line-through/);
  });

  test("「未完了」フィルターで未完了のみ表示", async ({ page }) => {
    await page.getByRole("button", { name: /^未完了\(/ }).click();

    await expect(page.getByText("やること")).toBeVisible();
    await expect(page.getByText("おわったこと")).not.toBeVisible();
  });

  test("「完了」フィルターで完了のみ表示", async ({ page }) => {
    await page.getByRole("button", { name: /^完了\(\d+\)$/ }).click();

    await expect(page.getByText("おわったこと")).toBeVisible();
    await expect(page.getByText("やること")).not.toBeVisible();
  });

  test("「すべて」フィルターで全件表示", async ({ page }) => {
    await page.getByRole("button", { name: /^未完了\(/ }).click();
    await page.getByRole("button", { name: /^すべて/ }).click();

    await expect(page.getByText("やること")).toBeVisible();
    await expect(page.getByText("おわったこと")).toBeVisible();
  });
});

test.describe("完了の一括削除", () => {
  test("「完了を削除」で完了済みのみ消える", async ({ page }) => {
    await page.getByLabel("新しいTodoを追加").fill("残すタスク");
    await page.getByRole("button", { name: "追加" }).click();
    await expect(page.getByText("残すタスク")).toBeVisible();

    await page.getByLabel("新しいTodoを追加").fill("消すタスク");
    await page.getByRole("button", { name: "追加" }).click();
    await expect(page.getByText("消すタスク")).toBeVisible();

    // 2番目を完了にする
    const todoItem = page.getByRole("listitem").filter({ hasText: "消すタスク" });
    await todoItem.getByLabel("完了にする").click();
    await expect(todoItem.locator("span")).toHaveClass(/line-through/);

    await page.getByRole("button", { name: "完了を削除" }).click();

    await expect(page.getByText("消すタスク")).not.toBeVisible();
    await expect(page.getByText("残すタスク")).toBeVisible();
  });
});

test.describe("データベース永続化", () => {
  test("リロードしてもTodoが残る", async ({ page }) => {
    await page.getByLabel("新しいTodoを追加").fill("永続化テスト");
    await page.getByRole("button", { name: "追加" }).click();

    // APIレスポンスが反映されるのを待つ
    await expect(page.getByText("永続化テスト")).toBeVisible();

    await page.reload();
    await page.waitForSelector("form");

    await expect(page.getByText("永続化テスト")).toBeVisible();
  });
});
