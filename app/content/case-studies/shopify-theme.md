### The task

Build a Shopify theme that merchants can adapt to their products and branding. Pages needed to use configurable sections and nested blocks so merchants could update collections, text, and images without changing code.

The theme includes two presets: Bricks for fashion stores and Tiles for pet products. They use different styles and page compositions.

### My role

I held full responsibility for the product throughout development and release. My scope covered codebase architecture and evolution, feature development, quality assurance, release management, and publication in the Shopify Theme Store.

### Implementation

The theme has a library of more than 200 components, including page sections, nested blocks, and shared interface elements. Repeated markup is kept in Liquid snippets. Both presets use the same components, allowing them to be maintained and extended within one codebase.

Liquid handles server rendering, CSS defines styles and layouts, and TypeScript powers interactive elements. Vite builds the assets. The page's main content and links are available immediately, without waiting for JavaScript to load.

Section schemas define the settings available in the Shopify editor. Settings are grouped by purpose, with translated labels and help text stored in locale files.

### Responsive design and accessibility

The catalog, filters, product cards, forms, and cart were adapted for mobile and desktop screens. Image sizes match the viewport, and space is reserved for images to prevent content from shifting as they load.

Accessibility checks covered keyboard controls, visible focus, text and control contrast, image descriptions, and touch target sizes. Product information is available without hover, and the reading order is preserved on mobile.

### Testing and release

Before submission to the Theme Store, the main shopping flows were tested across browsers and screen sizes. Lighthouse was used to assess performance and accessibility.

The theme passed Shopify's review and was published in the Theme Store with the Bricks and Tiles presets.
