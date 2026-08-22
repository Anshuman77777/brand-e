export const userManualSections = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    summary: 'Learn what Brand-E does and where to begin.',
    icon: 'sparkles',
    topics: [
      {
        title: 'What is Brand-E?',
        body: 'Brand-E is an AI-powered workspace for small businesses and Instagram-first brands. It brings your catalogue, customer conversations, leads, and performance insights into one place.',
        bullets: [
          'Keep accurate product information in one catalogue.',
          'Give customers faster, more useful answers with an AI assistant.',
          'Turn conversations into organized leads and measurable growth.',
        ],
      },
      {
        title: 'A quick platform tour',
        body: 'Use the sidebar to move between the main areas of your workspace. Start by adding products, then review conversations and insights as customers interact with your brand.',
        tip: 'The Help Center is always available from the System section of the sidebar.',
      },
    ],
  },
  {
    id: 'account-management',
    title: 'Account Management',
    summary: 'Create an account, sign in, or recover access.',
    icon: 'user',
    topics: [
      {
        title: 'Sign Up Guide',
        steps: ['Open the Brand-E application.', 'Click Sign Up on the login screen.', 'Enter your required account information.', 'Submit the form to create your account.', 'Verify your account if verification is requested.'],
      },
      {
        title: 'Login and password recovery',
        steps: ['Open Brand-E and choose Login.', 'Enter the email and password used for your account.', 'Select the login action to open your dashboard.'],
        body: 'If login fails, check that your email and password are correct, then try again. Confirm that your account has been verified and that your connection is working. Use the password recovery option on the authentication screen when you cannot remember your password.',
      },
    ],
  },
  {
    id: 'dashboard-guide',
    title: 'Dashboard Guide',
    summary: 'Understand the workspace and move around quickly.',
    icon: 'grid',
    topics: [
      {
        title: 'Dashboard overview',
        body: 'The Dashboard is your starting point for a quick view of brand activity. The sidebar groups daily workflows into Overview, Manage, and System.',
        bullets: ['Dashboard: your workspace overview.', 'AI Studio: work with AI-powered content and assistance.', 'Analytics: inspect business performance.', 'Leads and Product Catalogue: manage customer opportunities and products.', 'Comment Moderation: review and manage incoming comments.', 'Settings: configure assistant prompts and preferences.'],
        tip: 'On smaller screens, open the menu button to reveal the sidebar navigation.',
      },
    ],
  },
  {
    id: 'product-management',
    title: 'Product Management',
    summary: 'Keep your catalogue useful for customers and AI.',
    icon: 'box',
    topics: [
      {
        title: 'Add and edit products',
        steps: ['Open Product Catalogue from the sidebar.', 'Choose the option to add a product and enter its name, description, price, category, and other available details.', 'Save the product so it appears in your catalogue.', 'Open an existing product to edit its details, then save your changes.'],
        body: 'Use clear, current descriptions and prices. Complete product information gives both customers and the assistant better context.',
      },
      {
        title: 'How AI uses product information',
        body: 'The assistant uses catalogue details as context when answering product questions and creating recommendations. Accurate names, descriptions, categories, and availability help it match customers with relevant products.',
        tip: 'Update the catalogue whenever an important product detail changes.',
      },
    ],
  },
  {
    id: 'ai-customer-assistant',
    title: 'AI Customer Assistant',
    summary: 'Turn product knowledge into helpful customer conversations.',
    icon: 'message',
    topics: [
      {
        title: 'How the assistant works',
        body: 'The AI assistant uses your product knowledge and configured prompts to respond to customer questions in a consistent brand voice. It can help customers understand products and decide what to explore next.',
        bullets: ['Answers common product and brand questions.', 'Uses relevant catalogue details as conversation context.', 'Suggests products based on a customer’s stated needs or interests.'],
      },
      {
        title: 'How businesses benefit',
        body: 'Faster replies can improve the customer experience, reduce repetitive work, and help your team focus on high-intent conversations. Review Settings to adjust the assistant’s communication style and notification prompts.',
      },
    ],
  },
  {
    id: 'lead-management',
    title: 'Lead Management',
    summary: 'Organize conversations and follow up with interested customers.',
    icon: 'users',
    topics: [
      {
        title: 'View and track leads',
        body: 'Open Leads to see customer opportunities collected by the platform. Select a lead to review its details and understand the customer’s conversation history and interest.',
        bullets: ['Review contact and lead information.', 'Open conversations for context before following up.', 'Track interested customers as they move toward a purchase.'],
      },
    ],
  },
  {
    id: 'analytics',
    title: 'Analytics',
    summary: 'Use performance signals to make better decisions.',
    icon: 'chart',
    topics: [
      {
        title: 'Understand business insights',
        body: 'Analytics brings key activity signals together so you can understand how your audience engages with your brand. Compare the available metrics over time and use the patterns to guide your content, catalogue, and follow-up decisions.',
        bullets: ['Engagement shows how audiences interact with your brand.', 'Audience metrics help you understand reach and customer interest.', 'Lead and conversation activity can reveal where follow-up is most valuable.'],
      },
    ],
  },
  {
    id: 'settings',
    title: 'Settings',
    summary: 'Configure your account and assistant preferences.',
    icon: 'settings',
    topics: [
      {
        title: 'Account and profile management',
        body: 'Settings is where you manage workspace preferences and account-related configuration. Keep your profile information current so your workspace remains connected to the right account.',
      },
      {
        title: 'Assistant configuration',
        body: 'Use Assistant Prompts to define how the AI communicates with customers and how notifications are written. Save changes when you are finished, and return to this area whenever your brand voice or workflow changes.',
        tip: 'Small, specific prompt changes are easier to evaluate than changing every instruction at once.',
      },
    ],
  },
]
