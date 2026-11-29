# EDC FUDMA CLIENT DEMONSTRATION & EXECUTIVE PITCH SCRIPT

**Target Audience:** Director of EDC, University Management, Deans, Faculty Representatives, Unit Supervisors  
**Official Motto & Slogan:** **"OUR SKILLS, YOUR SOLUTIONS."**  
**Host Application URLs:**
- Customer Web Portal: `http://localhost:3000`
- Administrative Dashboard: `http://localhost:3000/admin`
- Swagger API Docs: `http://localhost:5000/api/docs`

---

## 1. OPENING PRESENTATION SCRIPT (2 MINUTES)

> *"Good day, respected Director, distinguished University Executives, and esteemed EDC Unit Managers.*
>
> *I am proud to present the official digital commerce, production management, and payment engine of the **Entrepreneurship Development Centre (EDC), Federal University Dutsin-Ma (FUDMA) Branch**.*
>
> *Our guiding motto is: **'OUR SKILLS, YOUR SOLUTIONS.'***
>
> *For years, the exceptional craftsmanship of our students and master artisans across our seven business units—Tailoring, Bakery, Hair Making, Printing, Passport Photography, Shoes & Bags, and Bedding—was confined to walk-in foot traffic at the Take Off Campus Sports Complex.*
>
> *Today, we transform EDC into a digital powerhouse. Whether it is a science student purchasing a mandatory lab coat, a department ordering 500 conference banners, or a student ordering a birthday cake or customized hostel bedding, this platform unifies discovery, custom measurement input, automated quotations, secure payments, and live production tracking into a seamless university experience.*
>
> *Let us walk through live scenarios that illustrate how EDC operates as a modern digital enterprise."*

---

## 2. THE 11 DEMONSTRATION SCENARIOS

---

### Scenario 1: A Student Discovers and Orders an Official FUDMA Science Lab Coat
- **Business Unit:** Tailoring Unit
- **Navigation:** Navigate to `http://localhost:3000/products` or click **7 Business Units &rarr; Tailoring Unit** (`/units/tailoring-unit`).
- **Expected Screen:** Official FUDMA Tailoring storefront displaying the university lab coat with clear photography, approved price (₦6,500.00), and size selections (S, M, L, XL, XXL).
- **Actions:**
  1. Select size **"L"**.
  2. Click **"Add to Cart"**.
  3. Navigate to **Cart** (`/cart`) and click **"Proceed to Checkout"**.
  4. Select **"Sports Complex Take Off Campus (Free Hub Pickup)"**.
  5. Select **Paystack** or **Bank Transfer** and click **"Place Order"**.
- **Results:** Order is generated with a unique order number (e.g. `EDC-2026-0001`), status set to `CONFIRMED`.
- **What to Tell the Client:**
  > *"Notice how effortless this is. A student no longer wastes study hours walking across campus to ask if lab coats are available. The exact inventory is live, size is selected, receipt is generated instantly, and EDC receives the funds into the university account without cash handling risks."*

---

### Scenario 2: A Customer Orders a 2-Tier Birthday Cake with Custom Inscription
- **Business Unit:** Bakery Unit
- **Navigation:** Click **"Request Custom Order"** on homepage (`/custom-orders?unit=BAKERY`).
- **Expected Screen:** Bespoke Bakery Specification Wizard.
- **Actions:**
  1. Select Category: **"Cakes & Pastries"**.
  2. Select Tier Count: **"2 Tiers"**.
  3. Select Flavor: **"Red Velvet & Vanilla Marble"**.
  4. Inscription Text: *"Happy 21st Birthday Fatima - FUDMA CSC Class of 2026"*.
  5. Set Event Date: Select date 3 days in advance.
  6. Click **"Submit Custom Request"**.
- **Results:** System validates preparation lead-time and creates request record with status `PENDING_REVIEW`.
- **What to Tell the Client:**
  > *"Bakery items require specific lead times and custom messaging. The platform prevents customers from ordering last-minute cakes that our bakers cannot fulfill, while capturing the exact spelling of inscriptions to avoid costly confectionary mistakes."*

---

### Scenario 3: An Organization Requests Large-Format Flex Printing and Approves a Design Proof
- **Business Unit:** Printing Unit
- **Navigation:** Navigate to `/custom-orders?unit=PRINTING`.
- **Expected Screen:** Large Format & Graphic Press Request Form.
- **Actions:**
  1. Enter Dimensions: **"Width: 10 ft, Height: 4 ft"**.
  2. Material: **"Heavy-Duty Flex Banner with Metal Eyelets"**.
  3. Purpose: *"Annual FUDMA Science & Innovation Exhibition 2026"*.
  4. Upload Artwork file (drag and drop sample PDF/PNG, up to 10MB).
  5. Submit Request.
  6. In Admin Dashboard (`/admin/custom-orders`), unit manager clicks **"Issue Proof"** and uploads digital draft.
  7. In Customer Portal (`/customer/orders`), customer views proof and clicks **"Approve Design Proof"**.
- **Results:** Proof status changes to `APPROVED`; order advances to printing queue.
- **What to Tell the Client:**
  > *"In printing, disputes arise when clients say 'this is not what I sent.' Our Design Proof workflow protects EDC: printing cannot begin until the client explicitly reviews the digital proof and clicks Approve."*

---

### Scenario 4: A Customer Requests a Hair Styling Appointment
- **Business Unit:** Hair Making Unit
- **Navigation:** Click **7 Business Units &rarr; Hair Making Unit** (`/units/hair-making-unit`).
- **Expected Screen:** Hair Care & Salon Showcase.
- **Actions:**
  1. Click **"Book Appointment"**.
  2. Select Service: **"Knotless Braids & Scalp Treatment"**.
  3. Choose preferred date and time slot (e.g. *Tuesday at 2:00 PM*).
  4. Input styling notes: *"Waist length, color 1B attachment"*.
  5. Click **"Confirm Appointment"**.
- **Results:** Appointment saved with status `SCHEDULED`; customer receives confirmation slip on dashboard.
- **What to Tell the Client:**
  > *"Our hair styling salon at the Sports Complex is always in demand. The digital booking calendar prevents overbooking and ensures clients arrive precisely when their stylist is ready."*

---

### Scenario 5: A Student Books an Instant Passport Photography Session
- **Business Unit:** One Minute Passport
- **Navigation:** Navigate to `/units/one-minute-passport`.
- **Expected Screen:** One Minute Passport Studio Portal.
- **Actions:**
  1. Click **"Book Studio Slot"**.
  2. Select Category: **"Matriculation Clearance / Portal Upload"**.
  3. Background Specification: **"White Background (8 Copies + Digital Softcopy)"**.
  4. Select preferred 15-minute slot.
  5. Confirm.
- **Results:** Studio reservation generated with a reference number.
- **What to Tell the Client:**
  > *"During registration weeks, thousands of freshers need passport photos. This system eliminates chaos at the Take Off Campus studio gate by allocating precise 15-minute slots."*

---

### Scenario 6: A Customer Requests Artisan Leather Shoe Repair / Restoration
- **Business Unit:** Shoe and Bags Unit
- **Navigation:** Navigate to `/custom-orders?unit=SHOE_BAG`.
- **Expected Screen:** Leathercraft Custom & Repair Form.
- **Actions:**
  1. Select Request Type: **"Footwear Repair & Sole Replacement"**.
  2. Description: *"Italian leather oxford sole separation and heel restoration"*.
  3. Upload photo of footwear damage.
  4. Submit Request.
- **Results:** Request logged in queue; manager is notified to evaluate craftsmanship requirements.
- **What to Tell the Client:**
  > *"EDC does not just sell new leather shoes; our craftsmen restore existing leather goods. This feature brings sustainable income to our leather workshop from staff and faculty members."*

---

### Scenario 7: A Student Orders Customized Hostel Bedding Set
- **Business Unit:** Bedding Unit
- **Navigation:** Navigate to `/units/bedding-unit` or `/custom-orders?unit=BEDDING`.
- **Expected Screen:** Bedding & Textiles Storefront.
- **Actions:**
  1. Select Mattress Size: **"Single (4 × 6 ft - Standard FUDMA Hostel Bed)"**.
  2. Select Pattern: **"Navy Blue & Gold University Stripe"**.
  3. Includes: 1 Fitted Sheet, 1 Flat Sheet, 2 Pillowcases, and 1 Quilted Duvet.
  4. Add Custom Monogram Inscription: *"FUDMA Hostel C - Room 24"*.
  5. Add to Cart and proceed to checkout.
- **Results:** Tailored bedding set processed with unit lead-time.
- **What to Tell the Client:**
  > *"Every session, new students search for durable hostel bedding. EDC produces top-quality 100% cotton bedding locally, keeping university funds within FUDMA."*

---

### Scenario 8: An Administrator Reviews an Order and Issues an Itemized Quotation
- **Role:** Administrator / Unit Manager (`admin@fudma.edu.ng`)
- **Navigation:** Sign in at `/login` &rarr; click **"Custom Orders"** (`/admin/custom-orders`).
- **Expected Screen:** Staff Custom Order Review Console.
- **Actions:**
  1. Click on pending request (e.g. *Conference Flex Banners*).
  2. Click **"Draft Official Quotation"**.
  3. Add Line Item 1: *"Heavy-Duty 10x4 Flex Material"*, Qty: `2`, Unit Price: `₦12,000.00`.
  4. Add Line Item 2: *"Metal Eyelet Reinforcements & Hemming"*, Qty: `2`, Unit Price: `₦2,500.00`.
  5. Add Approved Delivery Fee: `₦1,000.00`.
  6. Set Expiration: `14 Days`.
  7. Click **"Send Official Quotation to Customer"**.
- **Results:** Quotation transitions to `SENT`; customer receives instant notification in their portal.
- **What to Tell the Client:**
  > *"Notice how structured this is. Staff cannot arbitrarily increase prices. Every quote requires itemized breakdown, creating an unassailable financial audit record."*

---

### Scenario 9: A Customer Reviews and Pays for a Quotation Online
- **Role:** Student / Customer (`student@fudma.edu.ng`)
- **Navigation:** Sign in &rarr; Go to **Customer Portal &rarr; My Quotations** (`/customer/quotations`).
- **Expected Screen:** Itemized Official Quotation Card.
- **Actions:**
  1. Review line items, total sum (`₦30,000.00`), and expiry date.
  2. Click **"Accept Quotation"**.
  3. System automatically converts quotation into an active `Order`.
  4. Click **"Pay Now via Paystack"** (or choose **"Upload Bank Slip"**).
  5. In sandbox mode, complete payment test with standard mock card.
- **Results:** Payment verified; Order status updates to `PAID`.
- **What to Tell the Client:**
  > *"The customer didn't have to visit the bank or write a cheque. Once accepted, the quotation becomes an enforceable order, payment is recorded, and production receives an immediate green light."*

---

### Scenario 10: Production Staff Updates Workshop Progress
- **Role:** Production Supervisor / Tailor (`tailor.manager@fudma.edu.ng`)
- **Navigation:** Sign in &rarr; Go to `/admin/orders`.
- **Expected Screen:** Production Workflow Pipeline.
- **Actions:**
  1. Locate order in status `PAID`.
  2. Click **"Update Production Stage"**.
  3. Change stage: `PAID` &rarr; `IN_PRODUCTION`.
  4. Add Craftsman Note: *"Pattern cut; assembling sleeves and official FUDMA chest pocket embroidery"*.
  5. Next update: `QUALITY_CHECK` &rarr; `READY_FOR_PICKUP`.
- **Results:** System logs state transition in `OrderStatusHistory`; customer tracking view updates in real time.
- **What to Tell the Client:**
  > *"This completely eliminates the need for customers to call staff asking, 'Is my order ready?' They simply check their phone or enter their tracking ID on the website."*

---

### Scenario 11: EDC Director Reviews Live Financial Performance & Unit Metrics
- **Role:** Super Admin / Director (`admin@fudma.edu.ng`)
- **Navigation:** Navigate to `/admin`.
- **Expected Screen:** Executive Operations & Intelligence Dashboard.
- **Actions:**
  1. Review **Total Verified Revenue** (net reconciled sum).
  2. Review **Active Workload** (orders currently on workshop floors).
  3. Inspect **Revenue Breakdown by Unit** (Tailoring vs. Bakery vs. Printing).
  4. Check **Low-Stock Inventory Alerts** (items below threshold).
  5. Open `/admin/audit-logs` to review staff activities.
- **Results:** Clear, real-time institutional overview without waiting for month-end manual accounting.
- **What to Tell the Client:**
  > *"As Director, you have complete command visibility. You can see which unit is most profitable, which products need restocking, and every single naira paid into EDC accounts."*

---

## 3. CLOSING STATEMENT (1 MINUTE)

> *"Distinguished University Executives, what you have seen today is not a prototype or a conceptual wireframe. It is a complete, fully coded commercial platform specifically engineered for the Entrepreneurship Development Centre, Federal University Dutsin-Ma.*
>
> *It honors our motto: **'OUR SKILLS, YOUR SOLUTIONS.'***
>
> *With this platform, EDC can expand its customer base, safeguard university revenue, create measurable vocational training records for our students, and lead FUDMA as an exemplary, self-sustaining university enterprise.*
>
> *Thank you, and the platform is ready for your deployment."*

