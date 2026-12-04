import React from "react";

type Post = {
  number: string;
  title: string;
  date: string;
  readTime: string;
  href: string;
  image: string;
  alt: string;
  tint: string; // fallback colour shown until/if the image loads
};

// Drop your cover images into /public/images/blog/ (3:2 ratio works best)
const POSTS: Post[] = [
  {
    number: "01",
    title: "Designing differently in the AI era",
    date: "September 2026",
    readTime: "6 min read",
    href: "/blog/designing-differently-in-the-ai-era",
    image: "/images/blog/designing-differently-in-the-ai-era.png",
    alt: "A designer kneeling and arranging floating interface elements",
    tint: "#eceffd",
  },
];

const Blog = () => {
  return (
    <section
      aria-labelledby="blog-heading"
      className="relative min-h-screen bg-white px-6 pb-20 text-[#262626] antialiased"
    >
      {/* Intro */}
      <div className="relative flex min-h-[180px] justify-start pt-[110px] md:min-h-[252px] md:justify-end md:pt-[80px]">
        <p className="absolute left-0 top-[88px] m-0 text-[15px] font-medium tracking-[-0.01em] md:top-[86px]">
          ( Blog )
        </p>
       
        <h2
          id="blog-heading"
          className="m-0 max-w-[600px] text-left text-[clamp(26px,2.6vw,34px)] font-medium leading-[1.12] tracking-[-0.025em] md:text-right"
        >
          Notes on design, AI, and the new ways I am learning to work.
        </h2>
      </div>

      {/* Posts */}
      <ul className="m-0 grid list-none grid-cols-1 gap-x-6 gap-y-12 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {POSTS.map((post) => (
          <li key={post.number}>
            <a
              href={post.href}
              className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-800"
            >
              <div
                className="aspect-[3/2] w-full overflow-hidden"
                style={{ background: post.tint }}
              >
                <img
                  src={post.image}
                  alt={post.alt}
                  loading="lazy"
                  className="block h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
              <p className="m-0 mt-3 text-[13px] font-medium tracking-[-0.01em] text-[#8a8a8a]">
                {post.number} · {post.date} · {post.readTime}
              </p>
              <h3 className="m-0 mt-1 text-[20px] font-medium leading-[1.2] tracking-[-0.02em]">
                {post.title}
              </h3>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Blog;