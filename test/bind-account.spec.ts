import { test, expect } from "../fixtures/base.fixture";
import { Page } from "@playwright/test";
import { LoginPage } from "../pages/login.page";
import { OtpPage } from "../pages/otp.page";
import { BindAccountPage } from "../pages/bind-account.page";
import rawData from "../utils/data.json";
import rawUsers from "../utils/users.json";

const { otp: otpCode } = rawData.common;
const { success, nameMismatch, notFound, systemError } = rawData.bindAccount.baac;

// หลายเคสใช้ user เดียวกัน ถ้ารันพร้อมกันจะแย่ง session/OTP กัน จึงรันทีละเคสภายในไฟล์
test.describe.configure({ mode: "default" });

// ข้ามเคสจนกว่าจะใส่ข้อมูล user ใน utils/users.json
const users: Record<string, { phone: string; idcard: string }> = rawUsers;
const hasUser = (key: string) => Boolean(users[key]?.phone && users[key]?.idcard);
const successTest = hasUser("userBindSuccess") ? test : test.skip;
const failTest = hasUser("userBindFail") ? test : test.skip;

async function setupBindAccount(page: Page, user: { phone: string; idcard: string }) {
  await page.goto("/");
  await expect(page).toHaveTitle(/BeWallet/);
  const bindAccount = new BindAccountPage(page);
  await bindAccount.openBindAccountPage();
  await new LoginPage(page).login(user.phone, user.idcard);
  return {
    otp: new OtpPage(page),
    bindAccount,
  };
}

test("@user userBindMenu Bind Account OSM", async ({ page, user }) => {
  const { otp, bindAccount } = await setupBindAccount(page, user);
  await otp.processBindAccountOtp(otpCode);
  await bindAccount.selectOsmImg();
  await bindAccount.verifyBindAccountPageVisible();
  await bindAccount.verifyOsmImgBanks();
});

test("@user userBindMenu Bind Account OTHER", async ({ page, user }) => {
  const { otp, bindAccount } = await setupBindAccount(page, user);
  await otp.processBindAccountOtp(otpCode);
  await bindAccount.selectOtherImg();
  await bindAccount.verifyBindAccountPageVisible();
  await bindAccount.verifyOtherImgBanks();
});

successTest("@user userBindSuccess Bind Account BAAC success", async ({ page, user }) => {
  const { otp, bindAccount } = await setupBindAccount(page, user);
  await otp.processBindAccountOtp(otpCode);
  await bindAccount.selectOtherImg();
  await bindAccount.selectBaac();
  await bindAccount.submitAccountNo(success.accountNo);
  await bindAccount.verifyBindSuccess();
});

const failCases = [
  { name: "name mismatch", ...nameMismatch },
  { name: "account not found", ...notFound },
  { name: "system error", ...systemError },
];

for (const { name, accountNo, message } of failCases) {
  failTest(`@user userBindFail Bind Account BAAC ${name}`, async ({ page, user }) => {
    const { otp, bindAccount } = await setupBindAccount(page, user);
    await otp.processBindAccountOtp(otpCode);
    await bindAccount.selectOtherImg();
    await bindAccount.selectBaac();
    await bindAccount.submitAccountNo(accountNo);
    await bindAccount.verifyBindFailed(message);
  });
}
