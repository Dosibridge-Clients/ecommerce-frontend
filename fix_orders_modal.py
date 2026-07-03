import os

filepath = r"d:\E-commerce\Ecommerce_Frontend\src\app\dashboard\orders\order-actions.tsx"

with open(filepath, "r", encoding="utf-8") as f:
    content = f.read()

# Avoid double replacing
if "dark:bg-[#0a0a0a]" in content and "bg-white" in content:
    pass

# Main modal container
content = content.replace("bg-[#0a0a0a]", "bg-white dark:bg-[#111]")
content = content.replace("bg-white/[0.02]", "bg-gray-50 dark:bg-white/[0.02]")

# Cards inside modal
content = content.replace("bg-[#111]", "bg-gray-50 dark:bg-[#111]")
content = content.replace("bg-black/50", "bg-gray-100 dark:bg-black/50")
content = content.replace("bg-black", "bg-white dark:bg-black")
content = content.replace("bg-[#141414]", "bg-white dark:bg-[#141414]")

# Borders
content = content.replace("border-white/10", "border-gray-200 dark:border-white/10")
content = content.replace("border-white/5", "border-gray-200 dark:border-white/5")

# Text colors
content = content.replace("text-white px-2", "text-gray-900 dark:text-white px-2")
content = content.replace("text-white", "text-gray-900 dark:text-white")
content = content.replace("text-gray-900 dark:text-gray-900 dark:text-white", "text-gray-900 dark:text-white")
content = content.replace("text-neutral-400", "text-gray-500 dark:text-neutral-400")
content = content.replace("text-neutral-300", "text-gray-600 dark:text-neutral-300")
content = content.replace("text-neutral-500", "text-gray-500 dark:text-neutral-500")
content = content.replace("text-neutral-600", "text-gray-400 dark:text-neutral-600")

# Background hovers and transparent elements
content = content.replace("bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10", "bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-white/10")
content = content.replace("bg-white/5 rounded-full", "bg-gray-200 dark:bg-white/5 rounded-full")
content = content.replace("bg-white/5 rounded-md", "bg-gray-200 dark:bg-white/5 rounded-md")
content = content.replace("bg-white/10 text-white", "bg-gray-200 dark:bg-white/10 text-gray-900 dark:text-white")
content = content.replace("bg-white/5 hover:bg-white/10", "bg-gray-200 dark:bg-white/5 hover:bg-gray-300 dark:hover:bg-white/10")

with open(filepath, "w", encoding="utf-8") as f:
    f.write(content)
print("Fixed order-actions.tsx")

