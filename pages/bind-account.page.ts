import { Page, Locator, expect } from "@playwright/test";

export class BindAccountPage {
  readonly page: Page;

  readonly bindAccountCard: Locator;
  readonly membershipHeader: Locator;
  readonly osmImgLink: Locator;
  readonly otherImgLink: Locator;
  readonly bindAccountHeader: Locator;
  readonly backButton: Locator;
  readonly addAccountLink: Locator;
  readonly baacButton: Locator;
  readonly accountNoInput: Locator;
  readonly confirmButton: Locator;
  readonly retryButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.bindAccountCard = page.getByRole("link", { name: "Account ผูกบัญชี ธนาคาร" });
    this.membershipHeader = page.getByText("เลือกการเป็นสมาชิก");
    this.osmImgLink = page.getByRole("link", { name: "OSM-Img" });
    this.otherImgLink = page.getByRole("link", { name: "OTHER-Img" });
    this.bindAccountHeader = page.getByText("ผูกบัญชีเติมเงิน BeWallet");
    this.backButton = page.getByRole("img", { name: "Back" });
    this.addAccountLink = page.getByRole("link", { name: "เพิ่มบัญชีธนาคาร" });
    this.baacButton = page.getByRole("button", { name: "ธ.ก.ส." });
    this.accountNoInput = page.getByRole("textbox", { name: "เลขบัญชี" });
    this.confirmButton = page.getByRole("button", { name: "ยืนยัน" });
    this.retryButton = page.getByRole("button", { name: "ลองใหม่" });
  }

  async openBindAccountPage() {
    await this.bindAccountCard.waitFor({ state: "visible" });
    await this.bindAccountCard.click();
  }

  async selectOsmImg() {
    await this.membershipHeader.waitFor({ state: "visible" });
    await this.osmImgLink.waitFor({ state: "visible" });
    await this.osmImgLink.click();
  }

  async selectOtherImg() {
    await this.membershipHeader.waitFor({ state: "visible" });
    await this.otherImgLink.waitFor({ state: "visible" });
    await this.otherImgLink.click();
  }

  async goBack() {
    await this.backButton.waitFor({ state: "visible" });
    await this.backButton.click();
  }

  async verifyBindAccountPageVisible() {
    await this.bindAccountHeader.waitFor({ state: "visible" });
    await expect(this.bindAccountHeader).toBeVisible();
  }

  async verifyOsmImgBanks() {
    await expect(this.page.getByRole("button", { name: "ธ.ก.ส." })).toBeVisible();
  }

  async verifyOtherImgBanks() {
    await expect(this.page.getByRole("button", { name: "ธ.ก.ส." })).toBeVisible();
    await expect(this.page.getByRole("button", { name: "กรุงไทย" })).toBeVisible();
  }

  async selectBaac() {
    // ผู้ใช้ที่มีบัญชีผูกไว้แล้วจะเห็นรายการบัญชีก่อน ต้องกด "เพิ่มบัญชีธนาคาร"
    await expect(this.addAccountLink.or(this.baacButton)).toBeVisible();
    if (await this.addAccountLink.isVisible()) {
      await this.addAccountLink.click();
    }
    await this.baacButton.click();
  }

  async submitAccountNo(accountNo: string) {
    await this.accountNoInput.pressSequentially(accountNo, { delay: 50 });
    await expect(this.confirmButton).toBeEnabled();
    await this.confirmButton.click();
  }

  async verifyBindFailed(message: string) {
    await expect(this.page.getByText(message)).toBeVisible();
    await expect(this.retryButton).toBeVisible();
  }

  async verifyBindSuccess() {
    // ผูกสำเร็จจะไม่มีข้อความแจ้ง แต่กลับไปหน้าเลือกธนาคาร
    await expect(this.page).toHaveURL(/\/bind-account\?memberType=rpst/);
    await expect(this.bindAccountHeader).toBeVisible();
  }
}
