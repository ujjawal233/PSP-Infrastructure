# PSP Infrastructure Website
# Visit Website https://ujjawal233.github.io/PSP-Infrastructure/

A responsive multi-page static website built with HTML, CSS and vanilla JavaScript.

## Pages
- `index.html` — Home
- `about.html` — Company profile
- `services.html` — Civil, Mechanical and Electrical services
- `projects.html` — Project portfolio template
- `contact.html` — Contact details and enquiry form

## Run locally
Install Node.js, then run `node server.js` from the project folder and open
`http://localhost:5000`. The contact form needs this server to save enquiries;
opening the HTML directly or using a static-only preview will not submit them.

Submitted enquiries are stored in `user.json` in the project folder. Keep this
file private and back it up securely. For a public deployment, use a host with
a persistent writable disk (or replace the JSON storage with a database); data
on temporary hosting filesystems may be lost when the host restarts.

## GitHub Pages contact form
GitHub Pages serves static files only and cannot run `server.js` or write to
`user.json`. Deploy this Node server separately on a host with persistent
storage. Set `ALLOWED_ORIGINS` to `https://ujjawal233.github.io` and set
`DATA_FILE` to a file path on that host's persistent disk. Then set the
`data-api-url` attribute on the contact form in `contact.html` to the deployed
endpoint, for example `https://your-api-host.example/api/enquiries`, commit
and push the change, and use the GitHub Pages site as before.

## Before publishing
1. Replace the sample phone number, email address and location with verified business details.
2. Confirm the exact service list and remove anything your company does not offer.
3. Replace illustrative project photos and sample project categories with actual approved work. Do not present sample gallery items as completed projects.
4. Add your logo, legal company details, GST details (if appropriate), and social links.
5. Use HTTPS and protect/back up `user.json` when publishing the server.
6. Review image licensing and consider hosting optimized images locally.
7. Configure your actual domain and professional email.

## Customization
- Main styles: `assets/style.css`
- Navigation, reveal animation and contact form: `assets/script.js`
- Enquiry API and static website server: `server.js`
- Colors are defined at the top of `assets/style.css` using CSS variables.


## Official brand update
The header/footer now use a crop of the logo from the supplied PSP Infrastructure letterhead. Contact details and Vadodara office address have been updated from the letterhead. The floating WhatsApp link uses the listed first phone number. Review the crop quality and confirm that this number is WhatsApp-enabled before launch.


## Official logo asset
The header and footer now use a clearer crop of the PSP Infrastructure logo and service tagline from the subsequently supplied business-card photograph. The asset is stored at `assets/psp-official-logo.jpg`.
