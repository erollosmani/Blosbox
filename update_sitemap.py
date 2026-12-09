import os
import re
import html as html_mod
import urllib.parse
import datetime

def extract_page_images(html_path, base_url):
    if not os.path.exists(html_path):
        return []
    with open(html_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Remove noscript tracking pixels
    content = re.sub(r'<noscript>.*?</noscript>', '', content, flags=re.DOTALL)

    seen = set()
    images = []
    for m in re.finditer(r'<img\b[^>]*>', content):
        tag = m.group(0)
        src_m = re.search(r'src="([^"]+)"', tag)
        if not src_m:
            continue
        raw_src = src_m.group(1).strip()
        if not raw_src or 'facebook.com' in raw_src or 'Logo' in raw_src:
            continue
        # Normalize relative ../ prefix
        clean_rel = re.sub(r'^(?:\.\./)+', '', raw_src)
        # Decode first so we don't double-encode %20, then encode cleanly
        decoded_rel = urllib.parse.unquote(clean_rel)
        encoded_rel = '/'.join(urllib.parse.quote(seg) for seg in decoded_rel.split('/'))
        full_img_url = raw_src if raw_src.startswith('http') else f"{base_url}/{encoded_rel}"

        if full_img_url in seen:
            continue
        seen.add(full_img_url)

        alt_m = re.search(r'(?<=\s)alt="([^"]*)"', tag)
        alt_txt = html_mod.unescape(alt_m.group(1)).strip() if alt_m else ''
        images.append((full_img_url, alt_txt))
    return images

def generate_sitemap():
    root_dir = 'c:/Blosbox antigravity'
    base_url = "https://www.blosbox.com"
    today = datetime.date.today().isoformat()
    pages = [
        ("index.html", "1.0"),
        ("about.html", "0.8"),
        ("products.html", "0.85"),
        ("custom.html", "0.9"),
        ("bespoke.html", "0.85"),
        ("printing.html", "0.85"),
        ("customization.html", "0.85"),
        ("jewellery.html", "0.9"),
        ("jewellery-calculator.html", "0.95"),
        ("watches.html", "0.9"),
        ("leather.html", "0.9"),
        ("chocolates.html", "0.9"),
        ("gifts.html", "0.9"),
        ("cosmetics.html", "0.9"),
        ("insights.html", "0.85"),
        ("how-to-specify-custom-rigid-boxes-guide.html", "0.90"),
        ("custom-dental-aligner-rigid-box-case-study.html", "0.90"),
        ("custom-luxury-wine-accessories-neck-box-case-study.html", "0.90"),
        ("custom-oversized-luxury-award-boxes-case-study.html", "0.90"),
        ("custom-proposal-diamond-ring-box.html", "0.90"),
        ("other.html", "0.85")
    ]
    
    languages = ["en", "de", "fr", "it", "sv", "nl", "sq", "mk"]
    
    xml = ['<?xml version="1.0" encoding="UTF-8"?>']
    xml.append('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"')
    xml.append('        xmlns:xhtml="http://www.w3.org/1999/xhtml"')
    xml.append('        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">')
    
    total_img_tags = 0
    for filename, priority in pages:
        for lang in languages:
            if filename == "index.html":
                url_loc = f"{base_url}/" if lang == "en" else f"{base_url}/{lang}/"
                en_loc = f"{base_url}/"
                default_loc = f"{base_url}/"
            else:
                url_loc = f"{base_url}/{filename}" if lang == "en" else f"{base_url}/{lang}/{filename}"
                en_loc = f"{base_url}/{filename}"
                default_loc = f"{base_url}/{filename}"
            
            html_file_path = os.path.join(root_dir, filename) if lang == "en" else os.path.join(root_dir, lang, filename)
            page_imgs = extract_page_images(html_file_path, base_url)
            if filename == "index.html" and not page_imgs:
                page_imgs = [(f"{base_url}/BlosBox%20Handcrafting.webp", "Custom Luxury Rigid Boxes Handcrafted in Europe by Blosbox")]

            xml.append('  <url>')
            xml.append(f'    <loc>{url_loc}</loc>')
            xml.append(f'    <lastmod>{today}</lastmod>')
            xml.append('    <changefreq>weekly</changefreq>')
            xml.append(f'    <priority>{priority}</priority>')
            
            # Hreflang links
            xml.append(f'    <xhtml:link rel="alternate" hreflang="en" href="{en_loc}"/>')
            for l in ["de", "fr", "it", "sv", "nl", "sq", "mk"]:
                lang_href = f"{base_url}/{l}/" if filename == "index.html" else f"{base_url}/{l}/{filename}"
                xml.append(f'    <xhtml:link rel="alternate" hreflang="{l}" href="{lang_href}"/>')
            xml.append(f'    <xhtml:link rel="alternate" hreflang="x-default" href="{default_loc}"/>')

            # Google Images Sitemap entries with localized titles
            for img_loc, img_title in page_imgs:
                xml.append('    <image:image>')
                xml.append(f'      <image:loc>{html_mod.escape(img_loc)}</image:loc>')
                if img_title:
                    xml.append(f'      <image:title>{html_mod.escape(img_title)}</image:title>')
                xml.append('    </image:image>')
                total_img_tags += 1

            xml.append('  </url>')
            
    xml.append('</urlset>')
    
    sitemap_path = os.path.join(root_dir, 'sitemap.xml')
    with open(sitemap_path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(xml) + '\n')
        
    print(f"Generated comprehensive sitemap.xml with {len(pages) * len(languages)} URLs and {total_img_tags} localized <image:image> entries (lastmod: {today})")

if __name__ == '__main__':
    generate_sitemap()
