LUMOWL STUDIO WEBSITE — DEPLOYMENT NOTES

Files
- index.html: main website page
- PNG files: local visual assets used by the website

IMPORTANT
Keep index.html and all PNG files together in the same folder. The image paths are relative (for example, logo.png and sfera.png). Do not upload only index.html or move the images into another folder unless you also update the paths.

Cloudflare Pages deployment
1. Extract the ZIP.
2. Open the lumowl-studio folder and confirm index.html and all PNG files are present.
3. In Cloudflare Pages, create or open the project and choose Direct Upload (or upload the folder contents using the deployment flow available in your dashboard).
4. Upload the CONTENTS of the lumowl-studio folder, with index.html at the published root.
5. After deployment, open the site and check the homepage, all image sections, package buttons, care-plan controls, web-shop section and contact form.

Website content included
- Standard website package prices and separate PROMO PRICE values for the first 10 portfolio partner projects.
- 3D service prices.
- LUMOWL CARE monthly plans.
- Separate simple Lumowl Shop project from EUR 499, based on cash on delivery only. Card payment processing is not included.
- Contact email: contact@lumowlstudio.com.

Notes
- Domain registration and paid third-party services are not included in the website package prices.
- The contact form uses the existing Web3Forms endpoint and access key already present in the source project. Verify a test submission after deployment.
- The website is a static HTML page; its styling and JavaScript are embedded in index.html.
