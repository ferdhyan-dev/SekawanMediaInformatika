import { Builder, By, until, Key } from 'selenium-webdriver';
import assert from 'assert';
import chrome from 'selenium-webdriver/chrome.js';

import fs, { stat } from 'fs';
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import page_login from '../../test/pages/page_login.js';
import { asyncWrapProviders } from 'async_hooks';
import { elementLocated } from 'selenium-webdriver/lib/until.js';

let driver;

describe('APS Rejang Lebong', function () {

   this.timeout(600000);

  beforeEach(async function () {
    const options = new chrome.Options();
    options.addArguments(
      '--start-maximized',
      '--incognito',
      '--disable-infobars',
      '--disable-extensions',
      '--disable-popup-blocking',
      '--disable-notifications',
      '--disable-save-password-bubble',
      '--disable-features=PasswordManagerUI',
      '--disable-blink-features=AutomationControlled'
    );
    options.setUserPreferences({
      'credentials_enable_service': false,
      'profile.password_manager_enabled': false
    });

    driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();

    await driver.manage().window().maximize();
  });

  afterEach(async function () {
    if (this.currentTest.state === 'failed' && driver) {
      const ss_full = await driver.takeScreenshot();
      fs.writeFileSync(
        `ss_failed_${this.currentTest.title}.png`,
        Buffer.from(ss_full, 'base64')
      );
    }

    if (driver) {
      await driver.quit();
    }
  });

  it('Rejang Lebong Tes Login', async function () {

        console.log('Buka halaman login');
        await driver.get('https://aps-rejanglebong.skwn.dev/dev/index.php/login');
        
        const title = await driver.getTitle();
        assert.ok(title.includes('APS'), `Judul halaman tidak sesuai. Saat ini: ${title}`);

         let inputUsername = await driver.findElement(By.xpath('//*[@id="username"]'))
         let inputPassword = await driver.findElement(By.xpath('//*[@id="password"]'))
         let buttonLogin = await driver.findElement(By.xpath('//*[@id="kt_login_signin_submit"]'))
         await inputUsername.sendKeys('standard_user')
         await inputPassword.sendKeys('secret_sauce')
         await buttonLogin.click()

         await driver.sleep(7000);
    });



  it.skip('Rejang Lebong Tambah', async function () {

    console.log('Buka halaman login');
    await driver.get('https://aps-rejanglebong.skwn.dev/dev/');

    // login
    console.log('Login');
    const inputUsernamePOM = await driver.findElement(page_login.inputUsername);
    const inputPasswordPOM = await driver.findElement(page_login.inputPassword);
    const buttonLoginPOM = await driver.findElement(page_login.buttonLogin);

    await inputUsernamePOM.sendKeys('candidat');
    await inputPasswordPOM.sendKeys('password123');
    await buttonLoginPOM.click();

    // klik menu Pemilih Tetsap
    console.log('Klik menu Pemilih Tetap');
    const bttnPemilihTetap = await driver.wait(
      until.elementLocated(By.xpath("//span[@class='menu-text' and text()='Pemilih Tetap']")),
      10000
    );
    await driver.wait(until.elementIsVisible(bttnPemilihTetap), 10000);
    await bttnPemilihTetap.click();

    // tunggu elemen Hari Pemilihan muncul
    console.log('Tunggu halaman load');
    const titleHariPemilihan = await driver.wait(
      until.elementLocated(
        By.css('.row.d-flex.justify-content-center.font-size-h3.font-weight-bold.text-danger')
      ),
      10000
    );
    await driver.wait(until.elementIsVisible(titleHariPemilihan), 10000);
    const textHariPemilihan = await titleHariPemilihan.getText();
    console.log('Teks elemen:', textHariPemilihan);
    assert.ok(textHariPemilihan.includes('Hari Pemilihan'));

    // tunggu overlay hilang
    try {
      const overlay = await driver.findElement(By.css('.blockUI.blockOverlay'));
      await driver.wait(until.stalenessOf(overlay), 10000);
    } catch (e) {
      console.log('Tidak ada overlay');
    }

    console.log('Klik tombol Tambah');
    const bttnTambah = await driver.wait(
      until.elementLocated(By.css('.btn.btn-aps.font-weight-bolder.btn-sm')),
      30000
    );
    await driver.wait(until.elementIsVisible(bttnTambah), 10000);
    await bttnTambah.click();

    // pengisian form data
    console.log('Isi form');
    const noKK = await driver.wait(
      until.elementLocated(By.xpath('//*[@id="pemilih_kk"]')),
      30000
    );
    await driver.wait(until.elementIsVisible(noKK), 10000);
    await noKK.sendKeys('1234567812345678');

    const noNIK = await driver.wait(
      until.elementLocated(By.xpath('//*[@id="pemilih_nik"]')),
      30000
    );
    await driver.wait(until.elementIsVisible(noNIK), 10000);
    await noNIK.sendKeys('1212121212121212');

    const nama = await driver.wait(
      until.elementLocated(By.xpath('//*[@id="pemilih_nama"]')),
      30000
    );
    await driver.wait(until.elementIsVisible(nama), 10000);
    await nama.sendKeys('Agong');

    const alamat = await driver.wait(
      until.elementLocated(By.xpath('//*[@id="pemilih_alamat"]')),
      30000
    );
    await driver.wait(until.elementIsVisible(alamat), 10000);
    await alamat.sendKeys('Malang');

    const rt = await driver.wait(
      until.elementLocated(By.xpath('//*[@id="pemilih_rt"]')),
      30000
    );
    await driver.wait(until.elementIsVisible(rt), 10000);
    await rt.sendKeys('1');

    const rw = await driver.wait(
      until.elementLocated(By.xpath('//*[@id="pemilih_rw"]')),
      30000
    );
    await driver.wait(until.elementIsVisible(rw), 10000);
    await rw.sendKeys('2');

    await driver.sleep(500);

    console.log('Pilih kelurahan');
    const kelurahanDropdown = await driver.wait(
      until.elementLocated(By.xpath('//*[@id="select2-pemilih_kelurahan_id-container"]')),
      30000
    );
    await driver.wait(until.elementIsVisible(kelurahanDropdown), 30000);
    await driver.executeScript("arguments[0].scrollIntoView(true);", kelurahanDropdown);
    await kelurahanDropdown.click();
    await driver.sleep(500);

    const opsiKelurahan = await driver.wait(
      until.elementLocated(
        By.xpath("//li[contains(@id,'select2-pemilih_kelurahan_id') and contains(text(),'Adirejo')]")
      ),
      10000
    );
    await driver.wait(until.elementIsVisible(opsiKelurahan), 10000);
    await opsiKelurahan.click();

    console.log('Isi tempat dan tanggal lahir');
    const tempatLahir = await driver.wait(
      until.elementLocated(By.xpath('//*[@id="pemilih_tempat_lahir"]')),
      10000
    );
    await driver.wait(until.elementIsVisible(tempatLahir), 10000);
    await tempatLahir.sendKeys('Malang');

    const tanggalLahir = await driver.wait(
      until.elementLocated(By.xpath('//*[@placeholder="dd/mm/yyyy"]')),
      10000
    );
    await driver.wait(until.elementIsVisible(tanggalLahir), 10000);
    await tanggalLahir.sendKeys('01/01/2000');
    await tanggalLahir.sendKeys(Key.TAB);

    console.log('Pilih jenis kelamin');
    const labelJK = await driver.wait(
      until.elementLocated(By.xpath("//label[.//input[@name='pemilih_jk' and @value='L']]")),
      10000
    );
    await driver.wait(until.elementIsVisible(labelJK), 10000);
    await labelJK.click();
    // await driver.executeScript("arguments[0].click();", bttnJK);

    console.log('Pilih status kawin');

    // klik dropdown
    const dropdownStatusKawin = await driver.wait(
      until.elementLocated(By.xpath('//*[@id="select2-pemilih_status_kawin-container"]')),
      10000
    );
    await driver.wait(until.elementIsVisible(dropdownStatusKawin), 10000);
    await dropdownStatusKawin.click();

    await driver.sleep(500);

    const isiStatusKawin = await driver.wait(
      until.elementLocated(By.xpath("//li[contains(@class,'select2-results__option') and contains(text(),'Belum Kawin')]")),
      10000
    );
    await driver.wait(until.elementIsVisible(isiStatusKawin), 10000);
    await driver.executeScript("arguments[0].scrollIntoView(true);", isiStatusKawin);
    await isiStatusKawin.click();
    await isiStatusKawin.sendKeys(Key.TAB);


    /// Klik dropdown CALEG
    const dropdowns = await driver.wait(
      until.elementsLocated(By.xpath('//span[@class="select2-selection__arrow""]')),
      10000
    );

    if (dropdowns.length < 4) {
      throw new Error(`Dropdown ke-4 tidak ditemukan. Total elemen: ${dropdowns.length}`);
    }

    const dropdownCaleg = dropdowns[3];

    await driver.wait(until.elementIsVisible(dropdownCaleg), 10000);
    await driver.executeScript("arguments[0].click();", dropdownCaleg);

    await driver.sleep(500);

    const isiCaleg = await driver.wait(
      until.elementLocated(By.xpath("//li[contains(@class,'select2-results__option') and contains(text(),'Belum Kawin')]")),
      10000
    );
    await driver.wait(until.elementIsVisible(isiCaleg), 10000);
    await driver.executeScript("arguments[0].scrollIntoView(true);", isiCaleg);
    await isiCaleg.click();
    await isiCaleg.sendKeys(Key.TAB);


    // TPS
    console.log('Pilih TPS');
    const dropdownTPS = await driver.wait(
      until.elementLocated(By.xpath('//*[@id="pemilih_tps_id"]')),
      10000
    );
    await driver.wait(until.elementIsVisible(dropdownTPS), 10000);
    await dropdownTPS.click();

    console.log('Klik status radio');
    const statusRadio = await driver.wait(
      until.elementLocated(By.xpath("//input[@name='pemilih_status_id'][1]")),
      10000
    );
    await driver.wait(until.elementIsVisible(statusRadio), 10000);
    await statusRadio.click();

    console.log('Klik tombol Simpan');
    const bttnSimpan = await driver.wait(
      until.elementLocated(By.xpath('//*[@id="btn-simpan"]')),
      10000
    );
    await driver.wait(until.elementIsVisible(bttnSimpan), 10000);
    await bttnSimpan.click();

    console.log('Form berhasil dikirim, tunggu sebentar...');
    await driver.sleep(7000);
  });


it('Rejang Lebong Pencarian', async function () {

    console.log('Buka halaman login');
    await driver.get('https://aps-rejanglebong.skwn.dev/dev/');

    console.log('Login');
    const inputUsernamePOM = await driver.findElement(page_login.inputUsername);
    const inputPasswordPOM = await driver.findElement(page_login.inputPassword);
    const buttonLoginPOM = await driver.findElement(page_login.buttonLogin);

    await inputUsernamePOM.sendKeys('candidat');
    await inputPasswordPOM.sendKeys('password123');
    await buttonLoginPOM.click();

    // klik menu Pemilih Tetsap
    console.log('Klik menu Pemilih Tetap');
    const bttnPemilihTetap = await driver.wait(
      until.elementLocated(By.xpath("//span[@class='menu-text' and text()='Pemilih Tetap']")),
      10000
    );
    await driver.wait(until.elementIsVisible(bttnPemilihTetap), 10000);
    await bttnPemilihTetap.click();

    // tunggu elemen Hari Pemilihan muncul
    console.log('Tunggu halaman load');
    const titleHariPemilihan = await driver.wait(
      until.elementLocated(
        By.css('.row.d-flex.justify-content-center.font-size-h3.font-weight-bold.text-danger')
      ),
      10000
    );
    await driver.wait(until.elementIsVisible(titleHariPemilihan), 10000);
    const textHariPemilihan = await titleHariPemilihan.getText();
    console.log('Teks elemen:', textHariPemilihan);
    assert.ok(textHariPemilihan.includes('Hari Pemilihan'));

    // tunggu overlay hilang
    try {
      const overlay = await driver.findElement(By.css('.blockUI.blockOverlay'));
      await driver.wait(until.stalenessOf(overlay), 10000);
    } catch (e) {
      console.log('Tidak ada overlay');
    }

    console.log('Klik tombol cari');
    const cari = await driver.wait(
        until.elementLocated(By.xpath('//*[@id="table-inputpemilih_dtSearch"]')),
        30000
    );
    await driver.wait(until.elementIsVisible(cari), 10000);
    await cari.sendKeys('Bisma');

    const hasilBisma = await driver.wait(
        until.elementLocated(By.xpath('//tbody//tr[contains(., "Bisma")]')),
        10000
    );
    await driver.wait(until.elementIsVisible(hasilBisma), 10000);
    const teksBaris = await hasilBisma.getText();
    assert.ok(teksBaris.includes('Bisma'), 'Gagal: Teks hasil pencarian tidak mengandung nama "Bisma".');
    console.log(' Validasi Berhasil: Teks "Bisma" ditemukan pada baris hasil pencarian.');

    await driver.sleep(7000);

    });


    it('Rejang Lebong Filter', async function () {

    console.log('Buka halaman login');
    await driver.get('https://aps-rejanglebong.skwn.dev/dev/');

    console.log('Login');
    const inputUsernamePOM = await driver.findElement(page_login.inputUsername);
    const inputPasswordPOM = await driver.findElement(page_login.inputPassword);
    const buttonLoginPOM = await driver.findElement(page_login.buttonLogin);

    await inputUsernamePOM.sendKeys('candidat');
    await inputPasswordPOM.sendKeys('password123');
    await buttonLoginPOM.click();

    // klik menu Pemilih Tetsap
    console.log('Klik menu Pemilih Tetap');
    const bttnPemilihTetap = await driver.wait(
      until.elementLocated(By.xpath("//span[@class='menu-text' and text()='Pemilih Tetap']")),
      10000
    );
    await driver.wait(until.elementIsVisible(bttnPemilihTetap), 10000);
    await bttnPemilihTetap.click();

    // tunggu elemen Hari Pemilihan muncul
    console.log('Tunggu halaman load');
    const titleHariPemilihan = await driver.wait(
      until.elementLocated(
        By.css('.row.d-flex.justify-content-center.font-size-h3.font-weight-bold.text-danger')
      ),
      10000
    );
    await driver.wait(until.elementIsVisible(titleHariPemilihan), 10000);
    const textHariPemilihan = await titleHariPemilihan.getText();
    console.log('Teks elemen:', textHariPemilihan);
    assert.ok(textHariPemilihan.includes('Hari Pemilihan'));

    // tunggu overlay hilang
    try {
      const overlay = await driver.findElement(By.css('.blockUI.blockOverlay'));
      await driver.wait(until.stalenessOf(overlay), 10000);
    } catch (e) {
      console.log('Tidak ada overlay');
    }

    console.log('Klik tombol filter');
    const dropdownFilter = await driver.wait(
        until.elementLocated(By.xpath('//button[@class="btn btn-sm btn-light-aps d-flex justify-content-center"]')),
        30000
    );
    await driver.wait(until.elementIsVisible(dropdownFilter), 10000);
    await dropdownFilter.click();

    console.log('Klik dropdown Provinsi');
    const klikProvinsi = await driver.wait(
        until.elementLocated(By.xpath('//*[@id="select2-filter_provinsi_id-container"]')),
        10000
    );
    await driver.wait(until.elementIsVisible(klikProvinsi), 10000);
    await klikProvinsi.click();

    console.log('Pilih opsi Provinsi');
    const namaProvinsiYangDipilih = 'Bengkulu'; 
    const dropdownProvinsi = await driver.wait(
        until.elementLocated(By.xpath(`//li[contains(@id, 'select2-filter_provinsi_id') and text()='${namaProvinsiYangDipilih}']`)),
        10000
    );
    await driver.wait(until.elementIsVisible(dropdownProvinsi), 10000);
    await dropdownProvinsi.click();

    console.log('Klik tombol Apply Filter');
    const bttnApplyFilter = await driver.wait(
        until.elementLocated(By.xpath('//button[@class="btn btn-sm btn-aps font-weight-bold"]')),
        30000
    );
    await driver.wait(until.elementIsVisible(bttnApplyFilter), 10000);
    await bttnApplyFilter.click();

    console.log('Proses filter berhasil dilakukan.');

    await driver.sleep(7000);
    });


    it('Rejang Lebong Update', async function () {

    console.log('Buka halaman login');
    await driver.get('https://aps-rejanglebong.skwn.dev/dev/');

    console.log('Login');
    const inputUsernamePOM = await driver.findElement(page_login.inputUsername);
    const inputPasswordPOM = await driver.findElement(page_login.inputPassword);
    const buttonLoginPOM = await driver.findElement(page_login.buttonLogin);

    await inputUsernamePOM.sendKeys('candidat');
    await inputPasswordPOM.sendKeys('password123');
    await buttonLoginPOM.click();

    // klik menu Pemilih Tetsap
    console.log('Klik menu Pemilih Tetap');
    const bttnPemilihTetap = await driver.wait(
      until.elementLocated(By.xpath("//span[@class='menu-text' and text()='Pemilih Tetap']")),
      10000
    );
    await driver.wait(until.elementIsVisible(bttnPemilihTetap), 10000);
    await bttnPemilihTetap.click();

    // tunggu elemen Hari Pemilihan muncul
    console.log('Tunggu halaman load');
    const titleHariPemilihan = await driver.wait(
      until.elementLocated(
        By.css('.row.d-flex.justify-content-center.font-size-h3.font-weight-bold.text-danger')
      ),
      10000
    );
    await driver.wait(until.elementIsVisible(titleHariPemilihan), 10000);
    const textHariPemilihan = await titleHariPemilihan.getText();
    console.log('Teks elemen:', textHariPemilihan);
    assert.ok(textHariPemilihan.includes('Hari Pemilihan'));

    // tunggu overlay hilang
    try {
      const overlay = await driver.findElement(By.css('.blockUI.blockOverlay'));
      await driver.wait(until.stalenessOf(overlay), 10000);
    } catch (e) {
      console.log('Tidak ada overlay');
    }


    const TARGET_NAMA = 'Test Dung';
    const ALAMAT_BARU = 'Malang Kota';

    console.log('Mencari data ' + TARGET_NAMA);
    const cariTestDung = await driver.wait(
        until.elementLocated(By.xpath('//*[@id="table-inputpemilih_dtSearch"]')),
        30000
    );
    await driver.wait(until.elementIsVisible(cariTestDung), 10000);
    await cariTestDung.sendKeys(TARGET_NAMA);

    const hasilTestDung = await driver.wait(
        until.elementLocated(By.xpath(`//tbody//tr[contains(., "${TARGET_NAMA}")]`)),
        10000
    );
    await driver.wait(until.elementIsVisible(hasilTestDung), 10000); 
    console.log(`Data ${TARGET_NAMA} berhasil ditemukan.`);

    console.log('Klik tombol Update');
    const xpathBttnUpdateTarget = `//tbody//tr[contains(., "${TARGET_NAMA}")]//a[contains(@class, "btn-icon-warning")]`;

    const bttnUpdate = await driver.wait(
        until.elementLocated(By.xpath(xpathBttnUpdateTarget)),
        30000
    );
    await driver.wait(until.elementIsVisible(bttnUpdate), 10000);
    await bttnUpdate.click();

    console.log('Menunggu formulir terbuka dan elemen alamat siap');
    const klikAlamat = await driver.wait(
        until.elementLocated(By.xpath('//*[@id="pemilih_alamat"]')),
        10000
    );
    await driver.wait(until.elementIsVisible(klikAlamat), 10000);

    console.log('Membersihkan alamat lama dan mengisi alamat baru');
    await klikAlamat.clear(); 
    await driver.sleep(500); 
    await driver.executeScript("arguments[0].focus();", klikAlamat);
    await klikAlamat.sendKeys(ALAMAT_BARU); 
    console.log(`Alamat berhasil diisi: ${ALAMAT_BARU}`);

    console.log('Klik button Simpan');
    const bttnSimpanUpdate = await driver.wait(
        until.elementLocated(By.xpath(`//*[@id="btn-simpan"]`)),
        10000
    );
    await driver.wait(until.elementIsVisible(bttnSimpanUpdate), 10000);
    await bttnSimpanUpdate.click(); 

    console.log('Menunggu formulir tertutup dan data tabel di-refresh');
    await driver.wait(until.stalenessOf(bttnSimpanUpdate), 15000); 

    const barisSetelahUpdate = await driver.wait(
        until.elementLocated(By.xpath(`//tbody//tr[contains(., "${TARGET_NAMA}")]`)),
        10000
    );

    const teksBarisSetelahUpdate = await barisSetelahUpdate.getText();

    assert.ok(teksBarisSetelahUpdate.includes(ALAMAT_BARU), 
        `GAGAL: Update data tidak berhasil. Baris ${TARGET_NAMA} TIDAK mengandung alamat baru "${ALAMAT_BARU}".`);

    console.log(`Validasi Berhasil: Teks baris mengandung alamat baru "${ALAMAT_BARU}".`);
    console.log('Proses update berhasil dilakukan.');

    await driver.sleep(7000);
    });

    it.only('Rejang Lebong Import Data', async function () {

    const FILE_PATH = 'D:\\QA-digital.skola\\Template\\Contoh Basic Test Case.xlsx'; 
    const FILE_NAME = 'Contoh Basic Test Case.xlsx';
    
    console.log('Buka halaman login');
    await driver.get('https://aps-rejanglebong.skwn.dev/dev/');

    console.log('Login');
    const inputUsernamePOM = await driver.findElement(page_login.inputUsername);
    const inputPasswordPOM = await driver.findElement(page_login.inputPassword);
    const buttonLoginPOM = await driver.findElement(page_login.buttonLogin);

    await inputUsernamePOM.sendKeys('candidat');
    await inputPasswordPOM.sendKeys('password123');
    await buttonLoginPOM.click();

    console.log('Klik menu Pemilih Tetap');
    const bttnPemilihTetap = await driver.wait(
        until.elementLocated(By.xpath("//span[@class='menu-text' and text()='Pemilih Tetap']")),
        10000
    );
    await driver.wait(until.elementIsVisible(bttnPemilihTetap), 10000);
    await bttnPemilihTetap.click();

    console.log('Tunggu halaman load');
    await driver.wait(
        until.elementLocated(By.css('.row.d-flex.justify-content-center.font-size-h3.font-weight-bold.text-danger')),
        10000
    );
    try {
        const overlay = await driver.findElement(By.css('.blockUI.blockOverlay'));
        await driver.wait(until.stalenessOf(overlay), 10000);
    } catch (e) {
        console.log('Tidak ada overlay');
    }


    console.log('Membuka dropdown menu Tambah');
        const bttnDropdownToggle = await driver.wait(
            until.elementLocated(By.xpath("//button[contains(@class, 'dropdown-toggle-split')]")),
            10000
        );
        await driver.wait(until.elementIsVisible(bttnDropdownToggle), 10000);
        await bttnDropdownToggle.click();
        
        console.log('Klik Import Excel');
        const linkImportExcel = await driver.wait(
            until.elementLocated(By.xpath("//a[contains(@class, 'dropdown-item') and contains(text(), 'Import Excel')]")),
            10000
        );
        await driver.wait(until.elementIsVisible(linkImportExcel), 10000);
        await linkImportExcel.click();
        
        console.log('Menunggu title Upload File muncul');
        const modalTitle = await driver.wait(
            until.elementLocated(By.xpath("//h5[contains(text(), 'Upload Data Pemilih')]")),
            15000
        );
        await driver.wait(until.elementIsVisible(modalTitle), 10000);
        
        console.log('Menemukan elemen input file');
        const inputChooseFile = await driver.wait(
            until.elementLocated(By.name('excel_file')),
            10000 
        );
        
        console.log(`Mengirim jalur file: ${FILE_PATH}`);
        await inputChooseFile.sendKeys(FILE_PATH);
        console.log(`File ${FILE_NAME} berhasil diisi ke elemen input.`);

        console.log('Klik tombol Upload File');
        const bttnUploadFile = await driver.wait(
            until.elementLocated(By.xpath("//div[@class='modal-footer']//button[text()='Upload']")), 
            10000 
        );
        await driver.wait(until.elementIsVisible(bttnUploadFile), 10000);
        await bttnUploadFile.click();
        console.log('Tombol Upload berhasil diklik');

        console.log('Menunggu pop-up konfirmasi muncul');
        const bttnKonfirmasiYa = await driver.wait(
            until.elementLocated(By.xpath("//button[contains(@class, 'swal2-confirm') and text()=' Yes']")),
            10000
        );
        console.log('Klik tombol Yes pada pop-up konfirmasi');
        await driver.wait(until.elementIsVisible(bttnKonfirmasiYa), 10000);
        await bttnKonfirmasiYa.click();

        console.log('Menunggu pop-up konfirmasi OK muncul');
        const bttnKonfirmasiOk = await driver.wait(
            until.elementLocated(By.xpath("//button[contains(@class='swal2-confirm') and text()='OK']")),
            10000
        );
        console.log('Klik tombol OK pada pop-up konfirmasi');
        await driver.wait(until.elementIsVisible(bttnKonfirmasiOk), 10000);
        await bttnKonfirmasiOk.click();
        
        console.log('Menunggu proses upload selesai dan modal tertutup');
        await driver.wait(until.stalenessOf(bttnKonfirmasiOk), 10000); 
        await driver.wait(until.stalenessOf(modalTitle), 30000); 
        
        console.log('Proses Import Data Pemilih selesai. Perlu validasi manual data di tabel.');
        await driver.sleep(7000);

          });





  });
