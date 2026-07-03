import os

black_in_light_files = [
    "src/app/dashboard/categories/CategoriesClient.tsx",
    "src/app/dashboard/reviews/ReviewsClient.tsx",
    "src/app/dashboard/contacts/ContactsClient.tsx",
    "src/app/dashboard/profile/ProfileClient.tsx"
]

light_in_dark_files = [
    "src/app/dashboard/footer/FooterClient.tsx",
    "src/app/dashboard/hero-slides/HeroSlidesClient.tsx"
]

base_dir = r"d:\E-commerce\Ecommerce_Frontend"

def fix_black_in_light():
    for f_path in black_in_light_files:
        full_path = os.path.join(base_dir, f_path)
        if not os.path.exists(full_path):
            print(f"Not found: {full_path}")
            continue
            
        with open(full_path, "r", encoding="utf-8") as f:
            content = f.read()
            
        # Avoid double replacing
        if "dark:bg-[#111]" in content:
            continue
            
        content = content.replace('bg-[#0a0a0a]', 'bg-white dark:bg-[#111]')
        content = content.replace('bg-[#141414]', 'bg-gray-50 dark:bg-[#141414]')
        content = content.replace('border-white/5', 'border-gray-200 dark:border-white/5')
        content = content.replace('text-white', 'text-gray-900 dark:text-white')
        
        # specific manual exceptions where we want text-white for badges or buttons
        content = content.replace('text-gray-900 dark:text-white px-4', 'text-white px-4')
        content = content.replace('text-gray-900 dark:text-white font-medium">', 'text-white font-medium">') 
        # wait, let's stick to safe regex or targeted replacements
        
        content = content.replace('text-neutral-300', 'text-gray-600 dark:text-neutral-300')
        content = content.replace('hover:bg-white/[0.02]', 'hover:bg-gray-50 dark:hover:bg-white/[0.02]')
        content = content.replace('bg-white/5', 'bg-gray-100 dark:bg-white/5')
        content = content.replace('hover:bg-white/5', 'hover:bg-gray-200 dark:hover:bg-white/5')
        content = content.replace('bg-white/10', 'bg-gray-200 dark:bg-white/10')
        content = content.replace('divide-white/5', 'divide-gray-200 dark:divide-white/5')
        content = content.replace('text-neutral-400', 'text-gray-500 dark:text-neutral-400')
        content = content.replace('bg-neutral-900/50', 'bg-gray-50 dark:bg-[#141414]')
        content = content.replace('bg-neutral-900/30', 'bg-gray-50 dark:bg-[#141414]')
        content = content.replace('border-neutral-800', 'border-gray-200 dark:border-white/5')

        with open(full_path, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"Fixed {f_path}")

def fix_light_in_dark():
    for f_path in light_in_dark_files:
        full_path = os.path.join(base_dir, f_path)
        if not os.path.exists(full_path):
            print(f"Not found: {full_path}")
            continue
            
        with open(full_path, "r", encoding="utf-8") as f:
            content = f.read()
            
        if "dark:bg-[#111]" in content:
            continue
            
        # bg-white -> bg-white dark:bg-[#111] ONLY if it's for containers, but we can just replace 'bg-white' 
        # that are followed by spaces or quotes.
        # Actually in FooterClient and HeroSlidesClient, bg-white is used for cards and inputs.
        content = content.replace('bg-white', 'bg-white dark:bg-[#111]')
        # Fix the ones that became dark:bg-[#111] dark:bg-[#111] accidentally just in case
        content = content.replace('bg-white dark:bg-[#111] dark:bg-[#111]', 'bg-white dark:bg-[#111]')
        
        # Replace text-black
        content = content.replace('text-black', 'text-gray-900 dark:text-white')
        
        # Replace borders
        content = content.replace('border-gray-100', 'border-gray-200 dark:border-white/5')
        content = content.replace('border-gray-200', 'border-gray-200 dark:border-white/5')
        content = content.replace('border-gray-300', 'border-gray-200 dark:border-white/5')
        
        # Clean up some button text-whites that were touched if any
        # (Though we didn't touch text-white)
        
        with open(full_path, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"Fixed {f_path}")

fix_black_in_light()
fix_light_in_dark()
