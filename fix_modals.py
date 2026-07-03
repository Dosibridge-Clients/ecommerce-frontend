import os
import glob

base_dir = r"d:\E-commerce\Ecommerce_Frontend"
modal_files = glob.glob(os.path.join(base_dir, "src/components/dashboard/**/*Modal.tsx"), recursive=True)

for full_path in modal_files:
    with open(full_path, "r", encoding="utf-8") as f:
        content = f.read()
        
    # Avoid double replacing
    if "dark:bg-[#111]" in content and "bg-white" in content and "bg-[#0a0a0a]" not in content:
        continue
        
    content = content.replace("bg-[#0a0a0a]", "bg-white dark:bg-[#111]")
    content = content.replace("bg-[#050505]", "bg-gray-50 dark:bg-[#141414]/30")
    content = content.replace("bg-[#141414]", "bg-gray-100 dark:bg-white/5")
    
    # Borders
    content = content.replace("border-white/10", "border-gray-200 dark:border-white/10")
    content = content.replace("border-white/5", "border-gray-200 dark:border-white/5")
    
    # Text
    content = content.replace("text-white", "text-gray-900 dark:text-white")
    content = content.replace("text-neutral-500 hover:text-gray-900 dark:text-white", "text-neutral-500 hover:text-gray-900 dark:text-neutral-400 dark:hover:text-white")
    content = content.replace("text-neutral-500 hover:text-white", "text-neutral-500 hover:text-gray-900 dark:hover:text-white")
    
    # Background hovers
    content = content.replace("bg-white/5 hover:bg-white/10", "bg-gray-100 hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10")
    
    with open(full_path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"Fixed {full_path}")

