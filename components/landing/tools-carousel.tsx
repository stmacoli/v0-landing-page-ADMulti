"use client"

const tools = [
  { name: "Google Sheets", logo: "https://www.gstatic.com/images/branding/product/2x/sheets_2020q4_48dp.png" },
  { name: "AppSheet", logo: "https://www.gstatic.com/images/branding/product/2x/appsheet_48dp.png" },
  { name: "ChatGPT", logo: "https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg" },
  { name: "Dropbox", logo: "https://cfl.dropboxstatic.com/static/images/logo_catalog/dropbox_logo_glyph_2024_m1.svg" },
  { name: "Google Drive", logo: "https://www.gstatic.com/images/branding/product/2x/drive_2020q4_48dp.png" },
  { name: "WhatsApp", logo: "https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" },
  { name: "Instagram", logo: "https://upload.wikimedia.org/wikipedia/commons/e/e7/Instagram_logo_2016.svg" },
  { name: "Google Workspace", logo: "https://www.gstatic.com/images/branding/productlogos/workspace/v1/192px.svg" },
  { name: "Google Forms", logo: "https://www.gstatic.com/images/branding/product/2x/forms_2020q4_48dp.png" },
  { name: "GitHub", logo: "https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png" },
  { name: "Notion", logo: "https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png" },
  { name: "Canva", logo: "https://static.canva.com/static/images/android-192x192-2.png" },
]

export function ToolsCarousel() {
  // Duplicamos para criar o efeito infinito
  const duplicatedTools = [...tools, ...tools]

  return (
    <section className="py-16 md:py-24 bg-background overflow-hidden">
      <div className="container mx-auto px-4 md:px-6 mb-12">
        <div className="text-center max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            Nossas Ferramentas
          </span>
          <h2 className="font-[family-name:var(--font-heading)] text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6 text-balance">
            Trabalhamos com as melhores ferramentas
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Utilizamos ferramentas modernas e confiáveis para organizar e 
            automatizar os processos do seu negócio.
          </p>
        </div>
      </div>

      {/* Carousel Container */}
      <div className="relative">
        {/* Gradient overlays */}
        <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-background to-transparent z-10" />
        <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-background to-transparent z-10" />
        
        {/* Scrolling container */}
        <div className="flex animate-scroll">
          {duplicatedTools.map((tool, index) => (
            <div
              key={`${tool.name}-${index}`}
              className="flex-shrink-0 mx-6 md:mx-8"
            >
              <div className="w-24 h-24 md:w-32 md:h-32 bg-card rounded-2xl border border-border flex flex-col items-center justify-center p-4 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 md:w-16 md:h-16 flex items-center justify-center mb-2">
                  <img 
                    src={tool.logo} 
                    alt={tool.name}
                    className="w-full h-full object-contain"
                    crossOrigin="anonymous"
                  />
                </div>
                <span className="text-xs md:text-sm text-muted-foreground text-center font-medium leading-tight">
                  {tool.name}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-scroll {
          animation: scroll 30s linear infinite;
        }
        .animate-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  )
}
