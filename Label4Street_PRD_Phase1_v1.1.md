# LABEL4STREET - Product Requirements Document

**Version:** 1.1  
**Updated:** 22 November 2026  
**Release:** Phase 1 - Digital Catalogue + Offline Store Engagement  
**Initial market stated in source PRD:** Kanpur, Uttar Pradesh, India  

---

## 1. Executive Summary

Label4Street is a fashion retail brand focused on curated branded casualwear and streetwear at attractive prices. The website's first release is **not an e-commerce store**. It is a premium digital catalogue where visitors can discover the available collection, check product details and stock availability, contact the store through WhatsApp, request a product try-on, and find the physical studio.

Customers must be able to browse the website immediately, without creating an account or logging in. They will not be able to add products to a cart, place online orders, pay online, or arrange shipping through the website. The intended customer journey is:

**Discover → Browse → Check availability → Enquire → Visit the studio → Try → Purchase in-store.**

The business team will use a separate, secure admin area to upload products, manage prices and size/colour-level stock, update product availability, and handle try-on requests and enquiries. The customer-facing experience should feel like a premium streetwear label; the admin experience should feel like a straightforward retail management tool.

This release should be designed so that later reservation, local delivery and full e-commerce capabilities can be added without rebuilding the entire application. Those later capabilities must not appear as active customer features in Phase 1.

## 2. Product Overview

### 2.1 Brand

- **Brand name:** Label4Street
- **Suggested tagline:** “Streetwear. Branded. Better Priced.”
- **Alternative tagline:** “Your Favourite Labels. Unexpected Prices.”
- **Brand personality:** Minimal, street-inspired, premium, modern, confident and affordable.
- **Positioning:** Curated branded fashion and statement streetwear at attractive prices, discoverable online and available to try and purchase at the physical studio.

Only merchandise whose source and authenticity have been verified may be represented publicly as authentic branded merchandise. Independently manufactured or unbranded items must be classified and described accurately. Internal source-verification documents must never be exposed on public pages.

### 2.2 Initial Product Categories

- T-shirts
- Hoodies
- Joggers

The catalogue may include additional categories later, but the Phase 1 navigation and homepage should prioritise these three.

### 2.3 Business Model

The physical studio is the point of purchase in Phase 1. The website supports discovery and customer engagement. Customers can inspect product photographs, brand, price, size, fit, fabric and availability, then contact the store or request to try the product. A submitted request is an enquiry only; it is **not a confirmed appointment, reservation, stock hold or sale** until staff has checked availability and confirmed directly with the customer.

## 3. Goals, Non-Goals and Success Metrics

### 3.1 Phase 1 Goals

1. Establish a professional digital presence for Label4Street.
2. Let customers browse published inventory without signing in.
3. Display accurate product photographs, brand, price, available sizes/colours and stock status.
4. Drive relevant WhatsApp enquiries and physical store visits.
5. Let customers submit a request to try a specific product and size.
6. Provide the store address, opening hours, contact details and map directions.
7. Give authorised staff an easy way to manage products and inventory without developer assistance.
8. Give staff a simple workflow for viewing and updating customer enquiries.
9. Protect customer contact data and internal supplier/purchase information.
10. Establish a modular foundation for future online reservations and e-commerce.

### 3.2 Explicit Non-Goals for Phase 1

The following are not to be built or exposed as customer-facing features in this release:

- Customer login, signup, registration or customer accounts.
- Add to Cart, shopping bag, Buy Now or checkout.
- Online payments or payment gateway integration.
- Online order placement or order history.
- Shipping address collection, courier integration or delivery tracking.
- Customer wishlist or saved products tied to an account.
- Automated reservation confirmation or guaranteed stock holds.
- Loyalty points, coupons or advanced promotions.
- AI fashion recommendations, live chat or customer mobile application.
- Complex analytics or multi-warehouse inventory.

A private admin login **is required**. It is for authorised business staff only and must not be displayed as a prominent link in public navigation.

### 3.3 Primary Success Metrics

- **Product engagement:** Product detail views and catalogue interactions.
- **Customer interest:** WhatsApp clicks and submitted try-on requests.
- **Store intent:** Clicks on directions and store contact actions.
- **Product demand:** Most-viewed products and most-enquired-about products.
- **Inventory performance:** Stock by product/variant and sell-through recorded by staff.
- **Enquiry handling:** New, contacted, confirmed, completed and cancelled request counts.
- **Customer retention:** Repeat visits and repeat enquiries where measurable with consent.

These are measurement targets/categories, not promised numeric performance targets. Numeric targets should be set after baseline traffic and store data exist.

## 4. Target Audience and User Needs

### 4.1 Primary Audience

Men and women approximately 18-35 years old.

### 4.2 Customer Segments

**College students (18-24):** Interested in oversized T-shirts, hoodies and relaxed fits; price-conscious; often discover fashion through Instagram.

**Young professionals (23-30):** Interested in branded casualwear and comfortable streetwear; value quality and reasonable prices.

**Fashion-conscious shoppers (18-35):** Interested in distinctive styles, less common pieces and limited availability; value product quality and authenticity.

### 4.3 User Personas

**Fashion Explorer** - Wants to discover distinctive branded clothing at attractive prices. Needs strong photography, brand information, clear pricing and current availability.

**Practical Buyer** - Wants comfortable everyday clothing. Needs accurate sizing, fabric/fit information, simple navigation and straightforward pricing.

**Store Visitor** - Prefers checking garments in person. Needs product availability, size selection, store address, directions and an easy way to contact the team before visiting.

**Store Administrator / Staff Member** - Manages merchandise and enquiries. Needs simple product upload, price editing, variant-level inventory updates and enquiry management without coding.

## 5. Release Scope and Roadmap

### 5.1 Phase 1 - Digital Catalogue + Offline Store Engagement (This Build)

Included:

- Public homepage and brand information.
- Shop/catalogue pages and category pages.
- Product search, filtering and sorting.
- Product detail pages with images, pricing, sizes, colours, fit, fabric and availability.
- WhatsApp enquiry links with product-specific prefilled text.
- Request-to-Try form, with manual staff follow-up and confirmation.
- Store information, opening hours, contact information and map/directions link.
- Privacy, terms, FAQ and applicable store policy pages.
- Private admin authentication and role-based access.
- Product, category, brand and variant management.
- Variant-level inventory management and stock movement history.
- Enquiry/try-on request management.
- Basic reporting and activity history.
- Responsive mobile, tablet and desktop layouts.

Excluded: customer accounts, cart, checkout, online payments, online order processing and shipping.

### 5.2 Phase 2 - Reservation and Local Fulfilment (Future)

Potential future capabilities: customer reservation workflow, optional customer accounts, local delivery requests, reservation notifications, enhanced inventory synchronisation, wishlist and promotional campaigns. These are not to be implemented as active Phase 1 functionality.

### 5.3 Phase 3 - Full E-commerce (Future)

Potential future capabilities: cart, checkout, online payments, shipping integration, order tracking, order history, returns/exchanges, coupons, loyalty features and wider geographic fulfilment. Phase 1 architecture should not make these additions unnecessarily difficult.

## 6. Information Architecture and Sitemap

### 6.1 Public Navigation

- Home
- Shop
- T-Shirts
- Hoodies
- Joggers
- Branded Finds
- About Us
- Visit Our Store

Header utilities:

- Search icon or search field.
- WhatsApp/contact shortcut.
- Optional clearly labelled “Visit Our Store” action.

There must be **no customer Login, Sign Up, Account, Cart or Checkout links/icons** in the public header, mobile menu or footer.

### 6.2 Public Sitemap

- Home
  - New Arrivals
  - Featured Collection
  - Shop by Category
  - Branded Finds
  - Brand Statement
  - Visit Our Studio
  - Instagram/social section
- Shop / All Products
  - T-Shirts
  - Hoodies
  - Joggers
  - Branded Finds
  - Product Detail
- About Label4Street
- Visit Our Store
- Contact Us
- FAQs
- Privacy Policy
- Terms & Conditions
- Exchange / Return Policy (only publish the actual store policy supplied by the business)

### 6.3 Private Admin Sitemap

- Admin Login
- Dashboard
- Products
- Add/Edit Product
- Categories and Brands
- Inventory / Variants
- Enquiries / Try-on Requests
- Customers / Enquiry Contacts (limited to necessary operational details)
- Website Content / Store Settings
- Reports
- Staff / Roles (Super Admin only)
- Activity Log
- Settings

Admin routes must be protected. Hiding a link is not sufficient protection; server-side authorisation is required.

## 7. Brand, UI and UX Requirements

### 7.1 Overall Visual Direction

The website should feel like a premium streetwear boutique, combining editorial fashion photography with restrained industrial retail cues. The visual direction should take inspiration from:

1. Industrial concrete interiors, warm lighting, recessed displays and black metal clothing rails.
2. Minimal retail environments with cream walls, neutral materials, clean product displays and generous whitespace.

The streetwear identity should come from photography, styling, typography and layout rather than excessive graffiti, neon colours or decorative graphics.

### 7.2 Suggested Colour Palette

- **Primary background:** Warm off-white `#F5F3EF`.
- **Primary text:** Almost black `#191919`.
- **Secondary background:** Light stone `#E7E4DD`.
- **Secondary text:** Grey `#777777`.
- **Borders:** Soft grey `#D9D6CF`.
- **Accent:** Muted olive `#747A63`.
- **Primary buttons:** Black with white text.

Avoid neon colours, bright gradients, excessive animation, cartoon-style icons, overly decorative fonts and unnecessary graffiti illustrations.

### 7.3 Typography

- Headings: Space Grotesk or Inter.
- Body: Inter.
- Optional editorial accent: restrained condensed sans-serif.
- Maintain clear hierarchy, readable body text and accessible contrast.

### 7.4 Photography

Product photography is central to the catalogue. Support:

- Front view.
- Back view where relevant.
- Close-up of material, print, stitching or detailing.
- Model/lifestyle photographs where available.
- Consistent neutral background and image treatment.
- Accurate garment colours.
- Recommended product image ratio: 4:5.

Use actual photographs of the business's garments for real inventory. Do not use generated or generic stock imagery as if it depicts an actual item for sale. If temporary demo imagery is needed during development, mark it clearly as sample/demo content and replace it before launch.

### 7.5 Responsive Design

Mobile-first is mandatory because customers are expected to arrive through social media links. Optimise for mobile phones, tablets and desktop screens. On mobile, use a compact navigation menu, thumb-friendly controls, readable product details, easy WhatsApp access and a simple filter drawer.

### 7.6 Interaction Principles

- Keep browsing friction low; do not require customer registration.
- Use clear language such as “View Collection”, “View Details”, “Request to Try”, “Ask on WhatsApp” and “Get Directions”.
- Do not use “Buy Now”, “Add to Cart”, “Checkout” or language implying online purchase.
- Make stock status clear but do not promise that an item will remain available until staff confirms it.
- Provide loading, empty, success and error states for search, forms and admin actions.
- Avoid inert controls, placeholder links and decorative buttons that do nothing.

## 8. Customer-Facing Functional Requirements

### 8.1 Homepage

**Objective:** Establish the brand identity and direct visitors to the available collection or the physical studio.

Recommended section order:

1. **Announcement strip:** Short store/collection message; editable in admin.
2. **Header/navigation:** Logo, category navigation, search, WhatsApp shortcut and store CTA. No customer account or cart icons.
3. **Hero:** Wide editorial streetwear image with headline: “STREETWEAR. BRANDED. BETTER PRICED.” Supporting text: “Discover curated fashion from distinctive labels at prices worth exploring.” Actions: “EXPLORE COLLECTION” and “VISIT OUR STORE”.
4. **New Arrivals:** Latest published products, showing photo, product name, brand, selling price, verified MRP/discount where applicable and availability.
5. **Shop by Category:** Three large visual cards for T-Shirts, Hoodies and Joggers.
6. **Featured Finds / Branded Finds:** Selected products. Only verified branded merchandise may be represented as authentic branded merchandise.
7. **Brand Statement:** “Not another ordinary clothing store. A place for distinctive fits, familiar labels and better prices.”
8. **Visit Our Studio:** Actual store photographs, location, address, opening hours, contact information, Google Maps/directions link and “Plan Your Visit” CTA.
9. **Instagram / Social:** Selected recent posts or a curated social feed; if integration is unavailable, use manually selected links/images rather than a broken embed.
10. **Footer:** About, contact, Instagram, WhatsApp, store location, store hours and policy links.

All homepage sections should be manageable or configurable where practical through the admin area.

### 8.2 Shop / Product Catalogue

**Objective:** Help users discover products and understand what is currently available in-store.

Requirements:

- Responsive product grid.
- Search by product name, SKU and brand where appropriate.
- Category filters: T-shirts, Hoodies, Joggers and any active category.
- Size filters: S, M, L, XL, XXL, based on actual variant availability.
- Brand filter.
- Price range filter.
- Audience/fit filter: Men, Women, Unisex.
- Availability filter: In Stock / Limited Stock / Out of Stock (exact labels configurable).
- Sort: Newest First, Price Low to High, Price High to Low.
- Show product count and active filters.
- Provide clear reset-filters action and empty state.
- Do not show unpublished, draft or archived products publicly.
- Sold-out products may be displayed only if the business chooses to show them; their unavailability must be explicit. Default recommendation: show in-stock products first and let users include sold-out items through a filter or setting.

Each product card should show:

- Product photograph.
- Product name.
- Brand.
- Selling price.
- Original MRP and discount only when the MRP has been entered and verified.
- Availability status.
- Click/tap target to open product details.

No product card should offer an add-to-cart or purchase action.

### 8.3 Product Detail Page

**Objective:** Give the customer enough information to decide whether to contact the store or visit to try the product.

Display:

1. Product name.
2. Brand.
3. Multiple product photographs/gallery.
4. Actual selling price.
5. Original MRP, only if verified.
6. Automatically calculated discount, only when verified MRP exists and is greater than selling price.
7. Available sizes and colours.
8. Product description.
9. Fabric information, where supplied.
10. Fit type.
11. Product availability by size/colour variant.
12. Product SKU, where useful to the customer.
13. Care instructions, where supplied.
14. Related products or more from the same category (optional, no AI personalisation required).

Primary CTA: **REQUEST TO TRY**. Secondary CTA: **ASK ON WHATSAPP**. A store-location prompt should also be accessible.

A product page must never imply that clicking a CTA has purchased or reserved the item.

### 8.4 Request-to-Try Form

The request form should be accessible from the product detail page. It must not require customer login.

Suggested fields:

- Customer name - required.
- Mobile number - required; validate for the configured target market.
- Product - prefilled from the product page and not freely changed unless the user returns to the catalogue.
- Preferred size - required when the product has sizes.
- Colour - required only when relevant and variants exist.
- Preferred visit date - optional or required according to store operations; use a date picker and do not allow past dates.
- Preferred time/window - optional or required according to store operations.
- Additional message - optional.
- Privacy/contact acknowledgement - required, with link to privacy notice.
- Separate marketing consent - optional and unchecked by default; not bundled with the request acknowledgement.

On submission:

1. Validate fields on client and server.
2. Save an enquiry with status **New**.
3. Show a success message explaining that the request has been received and the store will contact the customer to confirm product availability and the visit.
4. Do not show “Booking Confirmed” or “Reservation Confirmed”.
5. Do not automatically deduct stock or mark the item as reserved.
6. Make the enquiry visible in the admin dashboard.
7. Protect the endpoint with server-side validation and suitable rate limiting/spam controls.

Suggested confirmation text: “Thanks! Your request has been sent. Our team will contact you to confirm availability and your preferred visit time. Your request is not confirmed until the store contacts you.”

### 8.5 WhatsApp Enquiry

Every product detail page should have an “Ask on WhatsApp” action. It should open the configured WhatsApp destination with a URL-encoded prefilled message.

The message should include, where available:

- A polite enquiry.
- Product name.
- Brand.
- Product URL.
- SKU.
- Selected size and colour, if the customer selected them.

Example message:

“Hi Label4Street, I’m interested in [Product Name]. Could you please confirm availability? Size: [Size]. Colour: [Colour]. Product: [URL].”

The WhatsApp number must be configurable and must not be hard-coded in multiple components. Do not invent a phone number. If the business number has not been supplied, create a clear configuration placeholder and document that it must be set before launch.

### 8.6 Store Location and Visit Page

Provide a dedicated “Visit Our Store” page and a clear homepage section.

Display configurable fields:

- Store/studio name.
- Full postal address.
- Locality/city/state/pincode/country.
- Map embed or map destination link.
- Opening days and hours.
- Store phone/WhatsApp contact.
- Store photographs.
- Parking/access notes, if supplied.

“Get Directions” should open the configured map link. Do not invent a street address, coordinates, opening hours or phone number. The source PRD identifies Kanpur, Uttar Pradesh, India as the initial market; the exact store address and map pin still need confirmation/configuration.

### 8.7 About, Contact, FAQ and Policy Pages

- About page: brand story and positioning; editable content.
- Contact page: configured WhatsApp/phone/email/social links and store location.
- FAQ: answer store, sizing, availability and try-on questions using approved business information.
- Privacy Policy: explain enquiry data collection and use.
- Terms & Conditions: use business-approved terms.
- Exchange/Return Policy: publish only the actual policy supplied by the business. Do not invent terms.

## 9. Inventory, Pricing and Product Availability

### 9.1 Product Status

Admin-managed product statuses:

- Draft.
- Published.
- Out of Stock.
- Archived.

Only Published products should be publicly discoverable by default. Out of Stock products may remain visible with explicit status if enabled. Archived and Draft products must not appear in public search, category pages or direct product routes.

### 9.2 Product Availability Labels

Recommended customer-facing labels:

- **In Stock:** Available quantity is above the configured low-stock threshold.
- **Limited Stock:** Available quantity is at or below the configured threshold but greater than zero.
- **Out of Stock:** Available quantity is zero.

Threshold must be configurable. Avoid a false claim such as “Only 1 left” unless the actual available quantity is one and the business chooses to expose exact quantity. Availability must be calculated at variant level and should update when staff records offline sales or stock changes.

The site should communicate that online availability is indicative and may change due to in-store purchases. The store must confirm availability when responding to an enquiry.

### 9.3 Variant-Level Inventory

Inventory must be tracked for each size/colour variant.

Example:

Example variant stock:

- Oversized T-shirt - Size S - Black - 2 units.
- Oversized T-shirt - Size M - Black - 4 units.
- Oversized T-shirt - Size L - Black - 3 units.
- Oversized T-shirt - Size XL - Black - 1 unit.


Staff must be able to add stock, reduce stock, record an offline sale, mark a variant unavailable and correct stock with a reason. Every stock change must record timestamp, admin user, quantity delta and reason. Pending enquiries must not reduce stock. Phase 1 try-on requests do not create automatic stock holds.

### 9.4 Pricing and Discount Rules

- Selling price is required.
- Original MRP is optional.
- Display MRP/discount only where original MRP is documented and verified by the business.
- Discount percentage = `((MRP - Selling Price) / MRP) × 100`.
- Only calculate/display a discount when verified MRP is greater than selling price and both values are valid.
- If MRP is absent or unverified, display only the selling price.
- Purchase/landed cost is internal-only and must never appear on public pages or public APIs.

### 9.5 Product Source Classification

Internal classification:

- Authentic branded merchandise.
- Manufacturer-made / unbranded.
- Label4Street Originals (future).

Only verified products may be promoted in a “Branded Finds” / authentic branded collection. Store supplier and verification records securely in the admin system, never on the public product response.

## 10. Admin Dashboard Requirements

### 10.1 Admin Authentication and Roles

A secure private admin login is required. Customer login/signup is not required and must not be implemented.

Roles:

**Super Admin**
- Full access.
- Manage admin/staff users and roles.
- Manage products, categories and brands.
- Manage inventory.
- Manage enquiries.
- Edit website content and store settings.
- View reports and activity logs.

**Staff**
- Add/edit products.
- Update variant inventory.
- Manage enquiries and request statuses.
- Mark items sold.
- Cannot manage critical account/security settings or staff roles.

Requirements:

- Secure password-based or managed authentication.
- Password reset/recovery.
- Protected admin routes and server-side authorisation.
- Logout and session expiry controls.
- Passwords must never be stored in plaintext.
- No public admin registration.
- Initial super-admin provisioning must be documented securely; never commit credentials to source control.

### 10.2 Dashboard Overview

Show useful operational summary cards:

- Total active published products.
- Total variants / units in stock.
- Low-stock products/variants.
- Sold-out products/variants.
- New enquiries.
- Pending try-on requests.
- Recently added/updated products.

Prefer a simple dashboard over a complicated BI interface. Include direct shortcuts to add a product, update stock and review new enquiries.

### 10.3 Add/Edit Product

Fields:

- **Product name:** Text; required.
- **Slug:** Auto-generated/editable; unique.
- **Brand:** Text or managed dropdown; required.
- **Category:** Dropdown; required.
- **Description:** Rich text or plain text; required.
- **Product images:** Multi-image upload; at least one required.
- **Purchase/landed cost:** Number; admin-only and optional based on business process.
- **Original MRP:** Number; optional and shown only if verified.
- **MRP verified:** Checkbox/status; required before public discount display.
- **Selling price:** Number; required.
- **Sizes:** Variant builder; required where applicable.
- **Colours:** Variant builder; optional.
- **Audience:** Dropdown; Men / Women / Unisex.
- **Fabric:** Text; optional.
- **Fit type:** Dropdown/text; required.
- **Stock by variant:** Number; required for each active variant.
- **SKU:** Auto-generated or manual; unique.
- **Product source:** Dropdown; required internally.
- **Source verification notes:** Internal field; never public.
- **Product status:** Draft / Published / Out of Stock / Archived.
- **Featured product:** Toggle; optional.
- **Created/updated timestamps:** Automatic system fields.


Product management actions:

- Create, edit and duplicate a product.
- Change price and product description.
- Add/remove sizes and colours with safe handling of existing stock history.
- Replace, reorder and delete product images.
- Publish, unpublish or archive.
- Search by product name, brand and SKU.
- Bulk import/export via CSV as a recommended enhancement if feasible within MVP.

### 10.4 Inventory Management

- Display inventory by product and variant.
- Add stock / reduce stock.
- Record offline sale or adjustment reason.
- Mark variant unavailable.
- View low-stock and sold-out items.
- Preserve stock movement history; do not overwrite history silently.
- Prevent negative stock unless a super admin explicitly performs an audited correction.
- Reflect updates on public availability as soon as the database update succeeds.

### 10.5 Enquiry / Try-On Management

Store the following minimum data:

- Enquiry ID.
- Customer name.
- Mobile number.
- Product and product variant.
- Preferred date/time, if submitted.
- Customer message, if submitted.
- Consent timestamp/version where applicable.
- Submission timestamp.
- Current status.
- Staff owner/assignee, optional.
- Internal notes, not public.

Statuses:

1. New.
2. Contacted.
3. Confirmed (staff has contacted the customer and confirmed details; not automatically assigned on form submission).
4. Completed.
5. Cancelled.

Admin actions:

- View/search/filter enquiries.
- Open enquiry details.
- Change status.
- Add internal notes.
- Contact customer using a `tel:` link or WhatsApp link.
- Filter by status, date and product.

Do not send an automatic appointment-confirmation message before staff checks stock and confirms with the customer.

### 10.6 Website and Store Settings

Provide a simple settings interface for:

- Store name and address.
- City/state/pincode/country.
- Google Maps URL/embed destination.
- Opening hours and closed days.
- WhatsApp number and phone.
- Email and social links.
- Homepage announcement and editable brand copy.
- Low-stock threshold.
- Public availability display settings.

Do not hard-code values that the store team should be able to update. Protect sensitive settings by role.

### 10.7 Reports and Activity Logs

Basic reports:

- Product views, if analytics is configured.
- Most enquired-about products.
- Enquiry counts by status and date range.
- Current low-stock and sold-out inventory.
- Stock movement history.

Activity log should record meaningful admin operations such as product publish/edit, price changes, inventory changes, status changes and role changes. Logs should include timestamp, actor, action and relevant entity.

## 11. Data Model (Suggested)

The exact schema can be refined during implementation, but it should support the following entities and relationships.

### 11.1 Products

- Product ID.
- Product name and slug.
- Brand reference/name.
- Category reference.
- Description.
- Product source classification.
- Image/media references.
- Original MRP and MRP verification status.
- Selling price.
- Fabric, fit and audience.
- Product status and featured flag.
- Created and updated timestamps.

### 11.2 Product Variants

- Variant ID.
- Product ID.
- SKU.
- Size.
- Colour.
- Stock quantity.
- Availability state.
- Created and updated timestamps.

### 11.3 Inventory Movements

- Movement ID.
- Variant ID.
- Quantity delta.
- Movement type/reason (stock added, offline sale, adjustment, damaged, correction, etc.).
- Actor/admin user ID.
- Timestamp.
- Optional internal note.

### 11.4 Enquiries

- Enquiry ID.
- Customer name and mobile number.
- Product ID and optional variant ID.
- Preferred date/time.
- Customer message.
- Status.
- Consent record.
- Submission timestamp.
- Assigned staff and internal notes, optional.

### 11.5 Admin Users and Roles

- Admin user ID.
- Name.
- Login identifier.
- Authentication provider reference or securely managed credential metadata.
- Role.
- Active/disabled status.
- Created/updated timestamps.

### 11.6 Supporting Entities

- Categories.
- Brands.
- Product images/media.
- Store/site settings.
- Activity log.
- Internal supplier/source verification records (restricted to authorised admin roles).

Supplier name, purchase invoice reference, purchase cost, source verification status and internal notes must be kept private. Public endpoints must return only fields required by the customer-facing site.

## 12. Technology Recommendations and Architecture

Suggested custom-built stack:

- **Frontend:** Next.js (App Router).
- **Language:** TypeScript.
- **Styling:** Tailwind CSS with reusable components.
- **Backend:** Next.js server actions/API routes or a small Node.js service.
- **Database:** PostgreSQL.
- **ORM:** Prisma or Drizzle (implementation choice).
- **Authentication:** Managed authentication provider or established secure solution for admin only.
- **Image storage:** Cloudinary or compatible object storage.
- **Hosting:** Vercel or equivalent.
- **Analytics:** Google Analytics 4 or a privacy-conscious equivalent.
- **Messaging:** WhatsApp click-to-chat URL for MVP; API integration only if later justified.


Architecture principles:

- Build a modular monolithic application; do not introduce microservices for the MVP.
- Separate public product data from private admin/supplier data.
- Enforce authorisation on the server, not only in the UI.
- Validate form and admin inputs on the server.
- Keep secrets in environment variables.
- Provide migrations and seed data.
- Include an `.env.example` without real secrets.
- Optimise product images and use lazy loading.
- Ensure the schema can later support reservations and e-commerce without implementing those features now.

An established managed commerce platform may be considered if it materially reduces ongoing maintenance, but it must support variant-level inventory and the try-on enquiry workflow. The implementation should document the trade-offs if a different stack is selected.

## 13. Non-Functional Requirements

### 13.1 Performance

- Fast initial render on typical mobile networks.
- Optimised/compressed responsive images.
- Lazy-load below-the-fold product images.
- Avoid unnecessary client-side JavaScript.
- Maintain good Core Web Vitals.
- Paginate or incrementally load large catalogues.

### 13.2 Security

- Secure admin authentication and role-based access.
- Password hashing through established authentication tooling; never custom plaintext storage.
- Server-side validation and output encoding.
- Protection against common web vulnerabilities.
- Rate limiting and spam protection for public enquiry forms.
- Secure image upload validation (type, size and permissions).
- Restrict supplier, cost and customer data.
- Keep secrets out of the repository and client bundle.
- Use HTTPS in production.
- Back up the database regularly.

### 13.3 Accessibility

- Readable font sizes and strong contrast.
- Keyboard-accessible navigation and controls.
- Descriptive alt text for product images.
- Visible focus states.
- Proper labels and accessible error messages for forms.
- Do not rely on colour alone to convey stock state.

### 13.4 SEO and Sharing

- SEO-friendly product URLs.
- Unique page titles and descriptions.
- Product metadata and structured data only for fields that are accurate and publicly available.
- Open Graph/social sharing images.
- Sitemap.xml and robots.txt.
- Canonical URLs where appropriate.
- Do not use structured data to suggest online checkout or shipping if these are not supported.

### 13.5 Reliability and Maintainability

- Database backups and migration history.
- Error monitoring/logging.
- Inventory movement history.
- Graceful handling of failed enquiries.
- Admin activity logs.
- Clear environment setup and deployment instructions.
- Reusable components and documented project structure.

## 14. Privacy and Customer Data

The website collects customer information only when a visitor submits a try-on request or contacts the store through configured channels.

Requirements:

- Display a clear privacy notice near the enquiry form and link to the full privacy policy.
- Collect only information necessary to respond to the request.
- Explain why the mobile number and visit preferences are collected.
- Obtain appropriate acknowledgement/consent for handling the enquiry.
- Keep optional promotional consent separate and unchecked by default.
- Restrict customer information to authorised staff.
- Define an appropriate retention and deletion process with the business.
- Do not expose personal information in public pages, URLs, product APIs or analytics events.
- Avoid storing unnecessary sensitive personal information.

## 15. Analytics and Measurement

Instrument only the events needed to understand catalogue engagement and store intent. Suggested events:

- `view_item_list`
- `view_item`
- `search`
- `filter_products`
- `click_whatsapp`
- `start_try_on_request`
- `submit_try_on_request`
- `click_get_directions`
- `click_store_contact`

Do not send customer names, mobile numbers, free-text messages or other personal data to analytics tools. Analytics integration should be configurable and may be disabled until the business supplies the required property ID and consent approach.

## 16. Acceptance Criteria

- **AC-01 - Homepage:** Main brand, collection, category and store sections render correctly.
- **AC-02 - Public navigation:** All public links work; no customer login/cart/checkout appears.
- **AC-03 - Catalogue:** Published products display correctly.
- **AC-04 - Search and filters:** Search, category, size, brand, price and availability filters work.
- **AC-05 - Sorting:** Newest and price sort options work correctly.
- **AC-06 - Product details:** Product photos, details, price, variants and availability display correctly.
- **AC-07 - MRP/discount:** Discount appears only for verified MRP greater than selling price.
- **AC-08 - Availability:** Stock status reflects variant inventory and updates after admin stock changes.
- **AC-09 - No online purchase:** No cart, add-to-cart, checkout, online payment or order placement is available.
- **AC-10 - WhatsApp:** Product-specific click-to-chat opens with correct configured destination and prefilled text.
- **AC-11 - Try-on form:** Customer can submit without login; valid enquiry is saved and shown in admin.
- **AC-12 - Form confirmation:** Customer is told the store must contact them to confirm; no false booking confirmation.
- **AC-13 - Store location:** Address, hours and map/directions link display from configured settings.
- **AC-14 - Admin authentication:** Unauthenticated users cannot access admin routes or APIs.
- **AC-15 - Roles:** Staff cannot perform super-admin-only actions.
- **AC-16 - Add product:** Admin can create and publish a product without coding.
- **AC-17 - Edit product:** Admin can update images, prices, description and variants.
- **AC-18 - Inventory:** Staff can adjust stock with a reason and movement history is retained.
- **AC-19 - Enquiries:** Admin can view, filter and update enquiry status.
- **AC-20 - Privacy:** Customer/supplier/internal cost data is not exposed publicly.
- **AC-21 - Responsive:** Core journeys work on common mobile, tablet and desktop sizes.
- **AC-22 - SEO:** Main pages have metadata, sitemap and appropriate indexing settings.
- **AC-23 - Security:** Public forms and uploads have server-side validation and abuse controls.
- **AC-24 - Maintainability:** Setup, environment variables, migrations, seed and deployment steps are documented.


## 17. MVP Delivery Plan

### Stage 1 - Foundation and Design

- Confirm brand assets, logo, imagery and final copy.
- Confirm store address, map link, hours and WhatsApp/phone details.
- Set up project structure, database and environment configuration.
- Finalise responsive design system and core page layouts.

### Stage 2 - Customer-Facing Catalogue

- Build header, footer and navigation.
- Build homepage and category sections.
- Build catalogue, search, filters and sorting.
- Build product detail pages and image gallery.
- Build WhatsApp prefilled enquiry links.
- Build Request-to-Try form and success/error states.
- Build store location, About, Contact and policy pages.

### Stage 3 - Admin and Backend

- Implement admin authentication and roles.
- Implement products, categories, brands and media management.
- Implement product variants and inventory movements.
- Implement dashboard summaries.
- Implement enquiry management and status workflow.
- Implement store and website settings.

### Stage 4 - Integration and Quality Assurance

- Connect public pages to database-backed product data.
- Test product creation, editing and publishing.
- Test price and verified discount logic.
- Test variant inventory and offline-sale adjustments.
- Test WhatsApp links and try-on enquiry submission.
- Test admin permissions and public/private data boundaries.
- Test mobile responsiveness, accessibility, performance and SEO.

### Stage 5 - Launch Preparation

- Import real products and actual product photography.
- Verify all prices, MRPs, brand source classifications and stock quantities.
- Add actual store details and WhatsApp destination.
- Review policies and privacy notice with the business.
- Configure domain, hosting, backups and analytics if used.
- Run final end-to-end checks before publishing.

## 18. Launch Dependencies and Configuration Checklist

The following information must be supplied by the business before the public launch. Do not invent these values:

- Final logo and approved brand assets.
- Exact store address and map pin/Google Maps link.
- Store opening days and hours.
- WhatsApp Business number and phone number.
- Public contact email, if any.
- Instagram/social profile URLs.
- Actual product images and descriptions.
- Product names, brands and category assignments.
- Selling prices and documented/verified MRPs where applicable.
- Variant sizes, colours and real stock quantities.
- Brand authenticity/source verification for products advertised as authentic branded merchandise.
- Approved privacy policy, terms and actual exchange/return policy.
- Admin/staff user details and secure initial admin provisioning.
- Hosting, domain, database and image-storage credentials in secure environment configuration.

Until supplied, use clearly identified placeholders in configuration or demo seed data. Never publish invented contact details, stock claims, policies, brand provenance or store hours.

## 19. Final Product Principles

1. **Catalogue first:** The website is for discovering and viewing available products, not ordering online.
2. **No customer account barrier:** Customers can browse and submit an enquiry without login/signup.
3. **In-store purchase:** The product journey ends with a store visit and offline purchase in Phase 1.
4. **Honest availability:** Stock status must be based on recorded variant inventory and confirmed by staff before a visit is treated as confirmed.
5. **Easy contact:** WhatsApp and Request to Try must be obvious and product-specific.
6. **Clear directions:** Store location and opening information must be easy to find.
7. **Simple operations:** Staff can manage products, inventory and enquiries without coding.
8. **Privacy by design:** Internal cost, supplier records and customer contact information remain protected.
9. **Future-ready, not overbuilt:** Prepare for future commerce without implementing cart, checkout, payment or delivery in this release.

**Label4Street - Streetwear. Branded. Better Priced.**
