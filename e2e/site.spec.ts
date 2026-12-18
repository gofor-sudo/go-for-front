import { test, expect, Page } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { POST as postQuote } from '../app/api/quote/route';

const out = path.resolve('artifacts/visual-qa');
async function screenshot(page: Page, name: string) {
  await page.evaluate(async () => { await document.fonts.ready; for (const img of document.images) img.loading = 'eager'; await Promise.all([...document.images].map(img => img.decode().catch(() => undefined))); });
  await page.locator('body').waitFor();
  await page.screenshot({ path: path.join(out, name), fullPage: true, animations: 'disabled' });
}
test.beforeAll(async () => fs.mkdir(out, { recursive: true }));

test('production homepage loads prioritized hero and records browser timing', async ({page}) => {
  await page.addInitScript(() => {
    (window as Window & { __goforLcp?: number[] }).__goforLcp=[];
    new PerformanceObserver(list => (window as Window & { __goforLcp?: number[] }).__goforLcp?.push(...list.getEntries().map(e=>e.startTime))).observe({type:'largest-contentful-paint',buffered:true});
  });
  const response=await page.goto('/'); expect(response?.status()).toBe(200);
  await page.locator('.hero-image').waitFor({state:'visible'});
  await page.locator('.hero-image').evaluate((img:HTMLImageElement)=>img.decode());
  const metrics=await page.evaluate(()=>({navigation:performance.getEntriesByType('navigation').map(e=>({responseStart:Math.round((e as PerformanceNavigationTiming).responseStart),domContentLoaded:Math.round((e as PerformanceNavigationTiming).domContentLoadedEventEnd),load:Math.round((e as PerformanceNavigationTiming).loadEventEnd)}))[0],lcp:(window as Window & {__goforLcp?:number[]}).__goforLcp?.at(-1)??null,heroCurrentSrc:(document.querySelector('.hero-image') as HTMLImageElement)?.currentSrc}));
  await fs.writeFile(path.join(out,'production-performance.json'),JSON.stringify(metrics,null,2));
  expect(metrics.heroCurrentSrc).toContain('/_next/image');
  expect(metrics.navigation.responseStart).toBeGreaterThan(0);
});

test('production security headers and indexing guards are present', async ({page,request})=>{
  const response=await page.goto('/');
  expect(response?.headers()['x-content-type-options']).toBe('nosniff');
  expect(response?.headers()['x-frame-options']).toBe('DENY');
  expect(response?.headers()['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(response?.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/);
  const robots=await request.get('/robots.txt'); expect(await robots.text()).toContain('Disallow: /');
  const sitemap=await request.get('/sitemap.xml'); expect(sitemap.status()).toBe(200); expect(await sitemap.text()).not.toContain('<loc>http');
  const privacy=await request.get('/privacy'); expect(privacy.status()).toBe(200);
});

test('draft catalog images stay out of public media paths', async ({page,request}) => {
  const manifest=JSON.parse(await fs.readFile(path.resolve('assets/processed/media-manifest.json'),'utf8'));
  const drafts=manifest.items.filter((item:any)=>item.publishStatus!=='approved');
  expect(drafts.length).toBeGreaterThan(0);
  for(const item of drafts.slice(0,5)){
    const response=await request.get(`/media/catalog/${item.id}-960.webp`);
    expect(response.status(),`${item.id} should remain private while ${item.publishStatus}`).toBe(404);
  }
  const approved=JSON.parse(await fs.readFile(path.resolve('src/data/approved-gallery.json'),'utf8'));
  expect(approved.some((item:any)=>drafts.some((draft:any)=>draft.id===item.id))).toBe(false);
});

test('unapproved videos remain private and hero keeps the approved-photo fallback', async ({page,request}) => {
  await page.goto('/');
  await expect(page.locator('.hero-image')).toBeVisible();
  await expect(page.locator('.hero video')).toHaveCount(0);
  await expect(page.locator('.hero-media-toggle')).toHaveCount(0);
  const inventory=JSON.parse(await fs.readFile(path.resolve('assets/processed/video-inventory.json'),'utf8'));
  const drafts=inventory.items.filter((item:any)=>item.publishStatus!=='approved');
  expect(drafts).toHaveLength(14);
  for(const item of drafts.slice(0,3)){
    expect((await request.get(`/media/video/${item.id}-1080.mp4`)).status()).toBe(404);
    expect((await request.get(`/media/video-posters/${item.id}.jpg`)).status()).toBe(404);
  }
});

test('local review index presents photos and videos and blocks unreviewed approval', async ({page})=>{
  await page.setViewportSize({width:1440,height:1000});
  await page.goto('http://127.0.0.1:4177');
  await expect(page.getByText(/49 image records · 14 video records/)).toBeVisible();
  await expect(page.locator('.card')).toHaveCount(63);
  const video=page.locator('.card[data-kind="video"]').first();
  await expect(video.locator('img')).toBeVisible();
  await video.getByRole('button',{name:'Approve video'}).click();
  await expect(video.locator('[aria-live]')).toContainText('Approval requires rights and privacy review');
  await page.screenshot({path:path.join(out,'media-review-local.png'),fullPage:true,animations:'disabled'});
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:path.join(out,'media-review-mobile.png'),fullPage:true,animations:'disabled'});
});

test('homepage screenshots at all target viewports and no overflow or broken images', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  const cases = [[1920,1080,'home-desktop-1920.png'],[1440,900,'home-desktop-1440.png'],[768,1024,'home-tablet-768.png'],[390,844,'home-mobile-390.png']] as const;
  for (const [width,height,name] of cases) {
    await page.setViewportSize({ width, height }); await page.goto('/'); await expect(page.getByRole('heading', { name: /Excellence in Every Detail/i })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.locator('img').evaluateAll(imgs => imgs.forEach(img => { (img as HTMLImageElement).loading = 'eager'; }));
    await expect.poll(() => page.locator('img').evaluateAll(imgs => imgs.every(img => (img as HTMLImageElement).naturalWidth > 0))).toBe(true);
    await screenshot(page,name);
  }
  expect(errors).toEqual([]);
});

test('major routes render and desktop/mobile screenshots', async ({ page }) => {
  const routes = [['/services','services'],['/services/interior','service-interior'],['/services/exterior','service-exterior'],['/services/brightwork','service-brightwork'],['/services/aviation','service-aviation'],['/gallery','gallery'],['/about','about'],['/contact','quote'],['/privacy','privacy']] as const;
  for (const [route,name] of routes) {
    for (const [width,height,suffix] of [[1440,900,'desktop'],[390,844,'mobile']] as const) {
      await page.setViewportSize({width,height}); await page.goto(route); await expect(page.locator('main')).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await expect.poll(() => page.locator('img').evaluateAll(imgs => imgs.every(img => (img as HTMLImageElement).naturalWidth > 0))).toBe(true);
      await screenshot(page,`${name}-${suffix}.png`);
    }
  }
});

test('navigation, filters, lightbox controls, and swipe work', async ({ page }) => {
  const pageErrors: string[] = []; page.on('pageerror', error => pageErrors.push(error.message));
  await page.setViewportSize({width:390,height:844}); await page.goto('/');
  await page.getByRole('button',{name:'Open navigation'}).click();
  await expect(page.getByRole('link',{name:'Our Work'}).last()).toBeVisible();
  await page.getByRole('link',{name:'Our Work'}).last().click(); await expect(page).toHaveURL(/gallery/);
  await expect(page.getByRole('button',{name:'Equipment',exact:true})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Airstairs',exact:true})).toBeEnabled();
  await page.getByRole('button',{name:'Brightwork',exact:true}).click();
  await expect(page.getByText(/Brightwork · 01/)).toBeVisible();
  await page.getByRole('button',{name:/Open photo/}).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button',{name:'All',exact:true}).click();
  const image=page.locator('.gallery-img');
  await image.evaluate(el=>{const x=el.getBoundingClientRect().x+el.getBoundingClientRect().width/2,y=el.getBoundingClientRect().y+el.getBoundingClientRect().height/2;const a=new Touch({identifier:1,target:el,clientX:x+100,clientY:y});const b=new Touch({identifier:1,target:el,clientX:x-100,clientY:y});el.dispatchEvent(new TouchEvent('touchstart',{touches:[a],bubbles:true}));el.dispatchEvent(new TouchEvent('touchend',{changedTouches:[b],bubbles:true}));});
  await expect(page.getByText(/02 \/ 10/)).toBeVisible();
  await expect(page.getByRole('button',{name:'Airstairs',exact:true})).toBeEnabled();
  expect(pageErrors).toEqual([]);
});

test('public gallery contains no review language or empty filters; service imagery is curated', async ({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/gallery');
  await expect(page.getByText(/seed photographs|pending publication review|images remain pending/i)).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Equipment',exact:true})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Before & After',exact:true})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Airstairs',exact:true})).toBeVisible();
  for(const route of ['/services/interior','/services/aviation'] as const){
    await page.setViewportSize({width:1440,height:900}); await page.goto(route);
    const image=page.locator('.service-lead-frame');
    await expect(image).toBeVisible();
    expect(await image.evaluate(el=>el.getBoundingClientRect().height)).toBeLessThan(600);
    await page.setViewportSize({width:390,height:844});
    expect(await image.evaluate(el=>el.getBoundingClientRect().height)).toBeLessThan(360);
  }
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/services/brightwork');
  await expect(page.locator('.gallery-stage')).toHaveCount(0);
  await expect(page.locator('img[src*="brightwork-polishing"]')).toHaveCount(1);
});

test('airstair detail divider works and quote validates with safe mailto fallback', async ({page})=>{
  await page.setViewportSize({width:1440,height:900}); await page.goto('/'); const slider=page.getByRole('slider',{name:'Adjust airstair detail panel split'}); await expect(slider).toBeVisible();
  const frame=page.locator('.before-after-frame'); const images=frame.locator('.before-after-image');
  const imageRects=await images.evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}}));
  expect(imageRects[0].y).toBe(imageRects[1].y); expect(imageRects[0].height).toBe(imageRects[1].height);
  expect(Math.abs(imageRects[0].width-imageRects[1].width)).toBeLessThan(2);
  await frame.scrollIntoViewIfNeeded(); await frame.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>(img as HTMLImageElement).decode().catch(()=>undefined))));
  await frame.screenshot({path:path.join(out,'before-after-desktop.png')});
  await slider.fill('35'); await expect(slider).toHaveValue('35');
  await expect(slider).toHaveAttribute('aria-valuetext','First detail panel 35% width');
  const adjustedWidths=await images.evaluateAll(nodes=>nodes.map(node=>node.getBoundingClientRect().width));
  expect(adjustedWidths[0]).toBeLessThan(adjustedWidths[1]);
  await page.setViewportSize({width:390,height:844}); await page.reload();
  const mobileFrame=page.locator('.before-after-frame'); const mobileRects=await mobileFrame.locator('.before-after-image').evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}}));
  expect(mobileRects[0].y).toBe(mobileRects[1].y); expect(mobileRects[0].height).toBe(mobileRects[1].height);
  await mobileFrame.scrollIntoViewIfNeeded(); await mobileFrame.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>(img as HTMLImageElement).decode().catch(()=>undefined))));
  await mobileFrame.screenshot({path:path.join(out,'before-after-mobile.png')});
  await page.goto('/contact');
  expect(await page.locator('form').evaluate(form=>(form as HTMLFormElement).checkValidity())).toBe(false);
  await page.getByLabel('Name *').fill('Test Visitor'); await page.getByLabel('Email *').fill('visitor@example.com'); await page.getByLabel('Aircraft manufacturer *').fill('Cessna'); await page.getByLabel('Aircraft model *').fill('172'); await page.getByLabel('Requested airport *').selectOption('FXE'); await page.getByLabel('Requested service *').selectOption({label:'Interior Cleaning & Disinfection'});
  await page.getByRole('button',{name:'Send Quote Request'}).click();
  const draft=page.getByRole('link',{name:'Open prepared email draft'});
  await expect(page.getByRole('status')).toContainText('Online email delivery is not configured');
  await expect(draft).toHaveAttribute('href',/^mailto:Goforaircraft@gmail\.com\?subject=/);
  await expect(draft).toHaveAttribute('href',/Aircraft%20manufacturer%3A%20Cessna/);
});

test('final mobile and tablet visual checks for About, service galleries, filters and hero', async ({page})=>{
  for(const [width,height,suffix] of [[768,1024,'tablet-768'],[390,844,'mobile-390']] as const){
    await page.setViewportSize({width,height}); await page.goto('/about');
    const eyebrow=page.locator('.about-intro>.eyebrow');
    await expect(eyebrow).toBeVisible();
    const positions=await page.evaluate(()=>({eyebrow:document.querySelector('.about-intro>.eyebrow')!.getBoundingClientRect().top,header:document.querySelector('.header')!.getBoundingClientRect().bottom}));
    expect(positions.eyebrow).toBeGreaterThan(positions.header+12);
    await screenshot(page,`final-about-${suffix}.png`);
  }
  for(const [route,name] of [['/services/interior','interior'],['/services/exterior','exterior']] as const){
    for(const [width,height,suffix] of [[1440,900,'desktop'],[768,1024,'tablet-768'],[390,844,'mobile']] as const){
      await page.setViewportSize({width,height}); await page.goto(route);
      const stage=page.locator('.service-related .gallery-stage'); await expect(stage).toBeVisible();
      if(width>800) expect(await stage.evaluate(el=>el.getBoundingClientRect().width)).toBeLessThan(600);
      await screenshot(page,`final-service-${name}-${suffix}.png`);
    }
  }
  await page.setViewportSize({width:390,height:844}); await page.goto('/gallery');
  await expect(page.getByText(/before & after|before-and-after pairing/i)).toHaveCount(0);
  const rail=page.locator('.gallery-filters');
  expect(await rail.evaluate(el=>el.scrollWidth>el.clientWidth)).toBe(true);
  await expect(page.locator('.gallery-filter-cue')).toBeVisible();
  await screenshot(page,'final-gallery-mobile-390.png');
  const lastFilter=page.getByRole('button',{name:'Airstairs',exact:true});
  await rail.evaluate(el=>{el.scrollLeft=el.scrollWidth});
  await expect.poll(()=>page.locator('.gallery-filter-cue').evaluate(el=>getComputedStyle(el).opacity)).toBe('0');
  const lastBounds=await lastFilter.boundingBox(),railBounds=await rail.boundingBox();
  expect(lastBounds!.x+lastBounds!.width).toBeLessThanOrEqual(railBounds!.x+railBounds!.width+1);
  await screenshot(page,'final-gallery-mobile-390-end.png');
  await page.goto('/');
  await expect(page.getByText(/before & after|before-and-after pairing/i)).toHaveCount(0);
  await screenshot(page,'final-home-mobile-390.png');
});

const validQuote = {
  name: 'Test Visitor', company: 'Test Flight Department', email: 'visitor@example.com', phone: '305-555-0100',
  manufacturer: 'Cessna', model: 'Citation XLS', registration: 'N123AB', service: 'Brightwork Polishing',
  airportCode: 'MIA', otherLocation: '', preferredDate: '2027-01-15', details: 'Please contact our flight department.', website: '',
};

function quoteRequest(payload: unknown, ip: string) {
  return new NextRequest('http://localhost/api/quote', {
    method: 'POST', headers: { 'content-type': 'application/json', host: 'localhost', origin: 'http://localhost', 'x-real-ip': ip, 'idempotency-key': crypto.randomUUID() }, body: JSON.stringify(payload),
  });
}

test('quote selection, required fields, and safe unconfigured server fallback', async ({page,request})=>{
  await page.setViewportSize({width:390,height:844}); await page.goto('/contact');
  await expect(page.getByLabel('Company Optional')).toBeVisible();
  await expect(page.getByLabel('Requested airport *')).toContainText('Miami International Airport (MIA)');
  await page.getByLabel('Requested airport *').selectOption('other');
  await expect(page.getByLabel('Airport identifier or service location *')).toBeVisible();
  await page.getByLabel('Airport identifier or service location *').fill('FLL area');
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const invalid=await request.post('/api/quote',{headers:{'x-real-ip':'198.51.100.51'},data:{...validQuote,email:'bad-address'}});
  expect(invalid.status()).toBe(400);
  const invalidService=await request.post('/api/quote',{headers:{'x-real-ip':'198.51.100.52'},data:{...validQuote,service:'Aircraft Maintenance'}});
  expect(invalidService.status()).toBe(400);
  const invalidOther=await request.post('/api/quote',{headers:{'x-real-ip':'198.51.100.53'},data:{...validQuote,airportCode:'other',otherLocation:''}});
  expect(invalidOther.status()).toBe(400);
  const invalidDate=await request.post('/api/quote',{headers:{'x-real-ip':'198.51.100.55'},data:{...validQuote,preferredDate:'2027-02-30'}});
  expect(invalidDate.status()).toBe(400);
  const malformed=await request.post('/api/quote',{headers:{'content-type':'application/json','x-real-ip':'198.51.100.56'},data:'null'});
  expect(malformed.status()).toBe(400);
  const unconfigured=await request.post('/api/quote',{headers:{'x-real-ip':'198.51.100.54'},data:validQuote});
  expect(unconfigured.status()).toBe(200);
  expect(await unconfigured.json()).toEqual({status:'not-sent',delivery:'unconfigured'});
});

test('quote form prevents duplicate submission while the request is in progress', async ({page})=>{
  await page.goto('/contact');
  await page.getByLabel('Name *').fill('Test Visitor'); await page.getByLabel('Email *').fill('visitor@example.com');
  await page.getByLabel('Aircraft manufacturer *').fill('Cessna'); await page.getByLabel('Aircraft model *').fill('Citation XLS');
  await page.getByLabel('Requested airport *').selectOption('MIA'); await page.getByLabel('Requested service *').selectOption({label:'Brightwork Polishing'});
  let submissions=0;
  await page.route('**/api/quote',async route=>{submissions++; await new Promise(resolve=>setTimeout(resolve,180)); await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({status:'not-sent',delivery:'unconfigured'})});});
  const button=page.getByRole('button',{name:'Send Quote Request'});
  await button.click(); await expect(page.getByRole('button',{name:/Sending Request/})).toBeDisabled();
  await expect(page.getByRole('status')).toContainText('not been emailed or stored');
  expect(submissions).toBe(1);
});

test('quote form exposes a clear recovery path after a delivery error', async ({page})=>{
  await page.goto('/contact');
  await page.getByLabel('Name *').fill('Test Visitor'); await page.getByLabel('Email *').fill('visitor@example.com');
  await page.getByLabel('Aircraft manufacturer *').fill('Cessna'); await page.getByLabel('Aircraft model *').fill('Citation XLS');
  await page.getByLabel('Requested airport *').selectOption('OPF'); await page.getByLabel('Requested service *').selectOption({label:'Brightwork Polishing'});
  const keys:string[]=[];
  let attempts=0;
  await page.route('**/api/quote',async route=>{
    keys.push(route.request().headers()['idempotency-key']); attempts++;
    if(attempts===1) return route.fulfill({status:502,contentType:'application/json',body:JSON.stringify({error:'We could not confirm the request status. Retry the form or use the email option below, then contact GOFOR directly if time-sensitive.'})});
    return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({status:'accepted',delivery:'provider-accepted'})});
  });
  await page.getByRole('button',{name:'Send Quote Request'}).click();
  await expect(page.locator('.quote-message[role="alert"]')).toContainText('could not confirm');
  await expect(page.getByRole('link',{name:'Open prepared email draft'})).toHaveAttribute('href',/^mailto:/);
  await page.getByRole('button',{name:'Send Quote Request'}).click();
  await expect(page.getByRole('status')).toContainText('accepted your request for delivery');
  await expect(page.getByRole('status')).toContainText('does not confirm arrival');
  expect(keys).toHaveLength(2); expect(keys[0]).toBe(keys[1]);
});

test('configured quote email is mocked and never sent externally', async ()=>{
  const env={GOFOR_EMAIL_PROVIDER:process.env.GOFOR_EMAIL_PROVIDER,RESEND_API_KEY:process.env.RESEND_API_KEY,GOFOR_QUOTE_FROM:process.env.GOFOR_QUOTE_FROM,GOFOR_QUOTE_TO:process.env.GOFOR_QUOTE_TO};
  const originalFetch=globalThis.fetch;
  const calls:Array<{url:string,authorization:string|null,idempotencyKey:string|null,body:any}> = [];
  process.env.GOFOR_EMAIL_PROVIDER='resend'; process.env.RESEND_API_KEY='playwright-fake-key';
  process.env.GOFOR_QUOTE_FROM='GOFOR Test <quotes@example.test>'; process.env.GOFOR_QUOTE_TO='test-inbox@example.test';
  try {
    globalThis.fetch=(async (input:RequestInfo|URL,init?:RequestInit)=>{calls.push({url:String(input),authorization:new Headers(init?.headers).get('authorization'),idempotencyKey:new Headers(init?.headers).get('idempotency-key'),body:JSON.parse(String(init?.body))});return new Response(JSON.stringify({id:'mock-message-id'}),{status:200,headers:{'content-type':'application/json'}})}) as typeof fetch;
    const spam=await postQuote(quoteRequest({...validQuote,website:'https://spam.example'},'198.51.100.60'));
    expect(spam.status).toBe(202); expect(calls).toHaveLength(0);
    const sent=await postQuote(quoteRequest(validQuote,'198.51.100.61'));
    expect(sent.status).toBe(200); expect(await sent.json()).toEqual({status:'accepted',delivery:'provider-accepted'});
    expect(calls).toHaveLength(1); expect(calls[0].url).toBe('https://api.resend.com/emails');
    expect(calls[0].authorization).toBe('Bearer playwright-fake-key');
    expect(calls[0].idempotencyKey).toMatch(/^[0-9a-f-]{36}$/i);
    expect(calls[0].body.to).toEqual(['test-inbox@example.test']);
    expect(calls[0].body.text).toContain('Aircraft model: Citation XLS');

    globalThis.fetch=(async ()=>new Response('provider test error',{status:500})) as typeof fetch;
    const failed=await postQuote(quoteRequest(validQuote,'198.51.100.62'));
    expect(failed.status).toBe(502); expect((await failed.json()).error).toContain('could not confirm');
  } finally {
    globalThis.fetch=originalFetch;
    for (const [key,value] of Object.entries(env)) { if(value===undefined) delete process.env[key]; else process.env[key]=value; }
  }
});

test('quote endpoint applies its per-IP rate limit', async ()=>{
  const provider=process.env.GOFOR_EMAIL_PROVIDER;
  process.env.GOFOR_EMAIL_PROVIDER='';
  try {
    const statuses=[];
    for(let i=0;i<6;i++) statuses.push((await postQuote(quoteRequest(validQuote,'198.51.100.70'))).status);
    expect(statuses).toEqual([200,200,200,200,200,429]);
  } finally {
    if(provider===undefined) delete process.env.GOFOR_EMAIL_PROVIDER; else process.env.GOFOR_EMAIL_PROVIDER=provider;
  }
});
