import {test,expect} from '@playwright/test';
test('customer shops and checks out',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'Studio Headphones'})).toBeVisible();
 await page.screenshot({path:'test-results/storefront.png',fullPage:true});
 await page.getByRole('button',{name:'Account'}).click();
 await page.getByLabel('Email').fill('browser-'+Date.now()+'@example.com');
 await page.getByLabel('Password').fill('Browser-password-123');
 await page.getByRole('button',{name:'Create account'}).click();
 await expect(page.getByRole('heading',{name:'Studio Headphones'})).toBeVisible();
 await page.getByRole('article').filter({hasText:'Studio Headphones'}).getByRole('button',{name:'Add to cart'}).click();
 await page.getByRole('button',{name:'Cart (1)'}).click();
 await expect(page.getByRole('heading',{name:'Total: $89.00'})).toBeVisible();
 await page.getByRole('button',{name:'Place demo order'}).click();
 await expect(page.getByRole('status')).toContainText('confirmed');
 await page.getByRole('button',{name:'Orders',exact:true}).click();
 await expect(page.getByText('Order #',{exact:false})).toBeVisible();
});
test('administrator views inventory',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Account'}).click();
 await page.getByLabel('Email').fill('admin@example.com');await page.getByLabel('Password').fill('CI-admin-password-123');
 await page.getByRole('button',{name:'Sign in'}).click();
 await page.getByRole('button',{name:'Admin',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Admin dashboard'})).toBeVisible();
 await page.screenshot({path:'test-results/admin.png',fullPage:true});
});
