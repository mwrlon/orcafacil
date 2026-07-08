OrçaFácil 

A simple and intuitive online tool to generate professional-looking quotes quickly, helping small business owners and freelancers streamline their sales process and impress clients. 

Table of Contents 

About the Project 

Features 

Technologies Used 

Getting Started 

License 

Contact 

About the Project 

This project is a website developed as part of the Systems Development curriculum at OrçaFacil. Its main goal is to solve a common problem faced by many small business owners, freelancers, and service providers: the difficulty of creating quick, professional, and organized quotes. Often, these individuals resort to manual methods (paper, WhatsApp messages) or struggle with accurate calculations, which can lead to lost sales and a less professional image. 

OrçaFácil aims to provide a simple, efficient, and user-friendly solution. Users can easily input client details and add products or services, with the system automatically calculating the total and generating a visually appealing quote ready for printing or sending to the client. The design focuses on a modern and user-friendly interface, ensuring accessibility and a seamless user experience across various devices. 

Target Audience: The system is designed for self-employed individuals, MEIs (Individual Micro-entrepreneurs), small shop owners, students organizing fairs or bazaars, and anyone who needs to create beautiful and fast quotes. 

Features 

Client Data Input: Easily fill in client details such as name, phone, and email. 

Dynamic Item Management: Add and remove products/services to the quote, specifying quantity and unit price. 

Automatic Total Calculation: The system automatically calculates the total value of the quote as items are added. 

Professional Quote Generation: Generate a visually appealing quote ready for presentation. 

PDF Export & Print Option: Option to print or save the generated quote as a PDF document. 

Responsive Design: Fully responsive design, adapting to different screen sizes (desktops, tablets, and smartphones). 

User Account Creation: Users can create an account to manage their quotes. 

Budget Management: View and manage a list of created budgets, including their status (approved/pending). 

Technologies Used 

Frontend: HTML5, CSS3 (Tailwind), JavaScript 

Backend: Node.js, Express 5 

Database: MySQL / MariaDB (via Knex.js query builder) 

Authentication: JWT (jsonwebtoken) + bcrypt for password hashing 

jsPDF (for PDF generation) 

Google Fonts (Poppins) 

Getting Started 

OrçaFácil is a full-stack app: a static frontend (HTML/CSS/JS) that talks to a Node.js/Express API backed by MySQL. To run it locally, follow these steps: 

1. Clone the repository 

bash 

git clone https://github.com/mwrlon/projeto-orcamento.git 
cd projeto-orcamento 

2. Install the backend dependencies 

bash 

npm install 

3. Create and configure your environment file 

Copy `server/.env.example` to `server/.env` and fill in your own MySQL credentials and a random `JWT_SECRET` (a ready-to-use example command is in the file itself). Make sure a MySQL/MariaDB server is running and that the database named in `DB_DATABASE` exists (e.g. `CREATE DATABASE orcafacil;`). 

4. Run the database migrations 

bash 

npm run migrate 

5. Start the API server 

bash 

npm start 

The API will be available at `http://localhost:3000`. Keep this running in its own terminal. 

6. Open the frontend 

The frontend is plain static HTML, so you can simply open `client/pages/index.html` in your browser (double-click it, or drag it in), or serve the `client/` folder with any static server. From there you can create an account, log in, and start creating quotes. 

License 

Distributed under the MIT License. See LICENSE for more information. 

 

Contact 

[Marlon] - [marlonmjr16@gmail.com] 

[Luís] - [luiseduardoziegler@gmail.com] 

[Thiago] - [thiagosdcamargo6455@gmail.com] 


 
