<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const policies = {
  privacy: {
    kicker: 'Privacy',
    title: 'Privacy Policy',
    updated: 'December 12, 2026',
    sections: [
      {
        heading: 'Who we are',
        paragraphs: [
          'MOUW Engineering operates this website and the employee portal. Questions about this policy can be sent to contact@mouwengineering.com or +1 6055920819.',
        ],
      },
      {
        heading: 'Information we collect',
        paragraphs: [
          'If you send a project inquiry, we collect the name, email, phone number, company, and message you type into the contact form.',
          'If you apply for a job, we collect the details you enter on the application and the resume file you upload.',
          'If you are an employee using the portal, we keep your account details, assigned projects, and the timesheets you submit.',
          'The site also receives ordinary technical information from your browser, such as the page you requested, so the pages can load.',
        ],
      },
      {
        heading: 'How we use it',
        paragraphs: [
          'We use contact details to reply to your inquiry. We use application details to consider you for a role. We use portal records to run timesheets, project assignments, and account access for people who work with us.',
          'We do not sell personal information.',
        ],
      },
      {
        heading: 'How long we keep it',
        paragraphs: [
          'Inquiry and application records are kept for as long as we need them to respond, hire, or meet a record we are required to hold. Portal records stay while the account is active and for the employment records that follow.',
        ],
      },
      {
        heading: 'Who can see it',
        paragraphs: [
          'Contact messages are available to people at MOUW Engineering who handle inquiries. Applications are available to HR and administrators. Timesheets and employee profiles are available to the employee and to administrators who review that work.',
          'The site is hosted with our infrastructure provider so the pages and files can be delivered. We do not give your information to advertisers.',
        ],
      },
      {
        heading: 'Your choices',
        paragraphs: [
          'You can ask what information we hold from a form you submitted, ask us to correct it, or ask us to delete an inquiry or application we no longer need. Email contact@mouwengineering.com. Employee records are handled through the portal and your administrator.',
        ],
      },
    ],
  },
  terms: {
    kicker: 'Terms',
    title: 'Terms and Conditions',
    updated: 'December 12, 2026',
    sections: [
      {
        heading: 'Using this website',
        paragraphs: [
          'These terms cover the public MOUW Engineering website, the contact and careers forms, and the employee portal. By using the site, you agree to these terms and to the Privacy Policy.',
        ],
      },
      {
        heading: 'Information on the site',
        paragraphs: [
          'Project descriptions, service pages, and staff profiles explain the work MOUW Engineering does. They are general information. They are not a proposal, a contract, or engineering advice for your property until we agree to that work in writing.',
        ],
      },
      {
        heading: 'Inquiries and applications',
        paragraphs: [
          'Sending a contact form or a job application does not create a client relationship or a job offer. We may decline, close, or follow up on an inquiry or application.',
          'You agree that the information you submit is accurate and that you have the right to send any resume or file you upload.',
        ],
      },
      {
        heading: 'The employee portal',
        paragraphs: [
          'Portal accounts are for people MOUW Engineering has authorized. Keep your password private. Do not try to enter another person’s account, change records you are not allowed to change, or interfere with the site.',
        ],
      },
      {
        heading: 'Our content',
        paragraphs: [
          'The text, logo, and page design on this site belong to MOUW Engineering. You may share a link to a public page. You may not copy the site or the logo for your own business without permission.',
        ],
      },
      {
        heading: 'Changes',
        paragraphs: [
          'We can update these terms or the pages on the site. The date at the top of this page is the latest revision. Continued use of the site after a change means you accept the revised terms.',
          'Questions about these terms can be sent to contact@mouwengineering.com.',
        ],
      },
    ],
  },
}

const policy = computed(() => policies[route.meta.policy] || policies.privacy)
</script>

<template>
  <v-container class="page-shell">
    <p class="section-kicker">{{ policy.kicker }}</p>
    <h1 class="page-title">{{ policy.title }}</h1>
    <p class="updated">Updated {{ policy.updated }}</p>

    <article class="policy-card">
      <section v-for="section in policy.sections" :key="section.heading">
        <h2>{{ section.heading }}</h2>
        <p v-for="paragraph in section.paragraphs" :key="paragraph">{{ paragraph }}</p>
      </section>
      <p class="policy-links">
        <router-link v-if="route.meta.policy !== 'privacy'" to="/privacy">Privacy Policy</router-link>
        <router-link v-if="route.meta.policy !== 'terms'" to="/terms">Terms and Conditions</router-link>
        <router-link to="/contact">Contact</router-link>
      </p>
    </article>
  </v-container>
</template>

<style scoped>
.page-shell {
  position: relative;
  z-index: 1;
  padding-top: 42px;
  padding-bottom: 64px;
}

.section-kicker {
  margin: 0;
  color: var(--text-kicker);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.page-title {
  margin: 10px 0 0;
  color: var(--text-title);
  font-size: clamp(2rem, 4vw, 3.2rem);
  line-height: 1.12;
}

.updated {
  margin: 12px 0 0;
  color: var(--text-path);
  font-size: 0.92rem;
}

.policy-card {
  max-width: 760px;
  margin-top: 28px;
  padding: 8px 4px 4px;
}

.policy-card h2 {
  margin: 28px 0 0;
  color: var(--text-card-title);
  font-size: 1.25rem;
}

.policy-card p {
  margin: 12px 0 0;
  color: var(--text-copy);
  line-height: 1.75;
}

.policy-links {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 32px;
}

.policy-links a {
  color: var(--text-kicker);
  font-weight: 700;
  text-decoration: none;
}
</style>
