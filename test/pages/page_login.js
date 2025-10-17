import { By } from "selenium-webdriver";

class PageLogin {
    static inputUsername = By.xpath('//*[@id="username"]');
    static inputPassword = By.xpath('//*[@id="password"]');
    static buttonLogin = By.xpath('//*[@id="kt_login_signin_submit"]');
}

// module.exports = PageLogin;

// pakai ini buat ESM support
export default PageLogin;
