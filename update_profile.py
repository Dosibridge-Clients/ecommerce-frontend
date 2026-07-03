import re

filepath = r"d:\E-commerce\Ecommerce_Frontend\src\app\profile\page.tsx"
with open(filepath, "r", encoding="utf-8") as f:
    content = f.read()

# Find the start of the account tab
start_str = "              {activeTab === 'account' && ("
end_str = """                )}
              </AnimatePresence>
            </div>"""

start_idx = content.find(start_str)
end_idx = content.find(end_str, start_idx)

if start_idx == -1 or end_idx == -1:
    print("Could not find the block to replace.")
else:
    new_account_content = """              {activeTab === 'account' && (
                  <motion.div 
                    key="account"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white"
                  >
                    <form onSubmit={handleSaveAccount} className="flex flex-col lg:flex-row gap-8 p-1">
                      
                      {/* Left Column: Account Management */}
                      <div className="w-full lg:w-1/3 flex flex-col gap-6">
                        <div>
                          <h3 className="text-sm font-bold text-gray-900 mb-4">Account Management</h3>
                          
                          {/* Profile Photo Area */}
                          <div className="bg-[#fdfaf6] border border-gray-100 rounded-xl p-4 flex flex-col items-center justify-center mb-4">
                            <div className="relative w-48 h-48 mb-4 rounded-xl overflow-hidden bg-gray-200">
                              <img 
                                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(formData.firstName || "User")}&background=random&size=300`}
                                alt="Profile"
                                className="w-full h-full object-cover"
                              />
                              <button type="button" className="absolute top-3 right-3 bg-white/50 backdrop-blur-sm p-2 rounded-full hover:bg-white/80 transition-colors">
                                <XCircle size={16} className="text-gray-600" />
                              </button>
                            </div>
                            <button type="button" className="w-full py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                              Upload Photo
                            </button>
                          </div>
                        </div>

                        {/* Password Section */}
                        <div className="space-y-4 mt-2">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-600">Old Password</label>
                            <input 
                              type="password" 
                              placeholder="********"
                              value={formData.currentPassword}
                              onChange={e => setFormData({...formData, currentPassword: e.target.value})}
                              className="w-full px-4 py-2.5 rounded-lg bg-white border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all text-sm"
                            />
                          </div>
                          
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-600">New Password</label>
                            <input 
                              type="password" 
                              placeholder="********"
                              value={formData.newPassword}
                              onChange={e => setFormData({...formData, newPassword: e.target.value})}
                              className="w-full px-4 py-2.5 rounded-lg bg-white border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all text-sm"
                            />
                          </div>

                          <div className="space-y-1.5 hidden">
                            <label className="text-xs font-bold text-gray-600">Confirm Password</label>
                            <input 
                              type="password" 
                              placeholder="********"
                              value={formData.confirmPassword}
                              onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
                              className="w-full px-4 py-2.5 rounded-lg bg-white border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all text-sm"
                            />
                          </div>

                          <button 
                            type="submit"
                            disabled={isSaving}
                            className="w-full py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors mt-2"
                          >
                            {isSaving ? "Saving..." : "Change Password"}
                          </button>
                        </div>
                      </div>

                      {/* Right Column: Profile Info */}
                      <div className="w-full lg:w-2/3 flex flex-col gap-8 lg:border-l lg:border-gray-100 lg:pl-8">
                        
                        {/* Profile Information */}
                        <div>
                          <h3 className="text-sm font-bold text-gray-900 mb-4">Profile Information</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-gray-600">Username</label>
                              <input 
                                type="text" 
                                value={formData.email.split("@")[0]}
                                disabled
                                className="w-full px-4 py-2.5 rounded-lg bg-white border border-gray-200 text-sm text-gray-500 cursor-not-allowed"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-gray-600">First Name</label>
                              <input 
                                type="text" 
                                value={formData.firstName}
                                onChange={e => setFormData({...formData, firstName: e.target.value})}
                                className="w-full px-4 py-2.5 rounded-lg bg-white border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all text-sm"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-gray-600">Nickname</label>
                              <input 
                                type="text" 
                                value={formData.displayName || formData.firstName}
                                onChange={e => setFormData({...formData, displayName: e.target.value})}
                                className="w-full px-4 py-2.5 rounded-lg bg-white border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all text-sm"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-gray-600">Role</label>
                              <select disabled className="w-full px-4 py-2.5 rounded-lg bg-white border border-gray-200 text-sm text-gray-500 cursor-not-allowed appearance-none">
                                <option>Subscriber</option>
                                <option>Customer</option>
                              </select>
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-gray-600">Last Name</label>
                              <input 
                                type="text" 
                                value={formData.lastName}
                                onChange={e => setFormData({...formData, lastName: e.target.value})}
                                className="w-full px-4 py-2.5 rounded-lg bg-white border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all text-sm"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-gray-600">Display Name Publicly as</label>
                              <input 
                                type="text" 
                                value={formData.displayName || formData.firstName}
                                disabled
                                className="w-full px-4 py-2.5 rounded-lg bg-white border border-gray-200 text-sm text-gray-500 cursor-not-allowed"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Contact Info */}
                        <div>
                          <h3 className="text-sm font-bold text-gray-900 mb-4">Contact Info</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-gray-600">Email (required)</label>
                              <input 
                                type="email" 
                                value={formData.email}
                                disabled
                                className="w-full px-4 py-2.5 rounded-lg bg-white border border-gray-200 text-sm text-gray-500 cursor-not-allowed"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-gray-600">WhatsApp</label>
                              <input 
                                type="text" 
                                value={formData.phoneNumber}
                                onChange={e => setFormData({...formData, phoneNumber: e.target.value})}
                                placeholder="@username or number"
                                className="w-full px-4 py-2.5 rounded-lg bg-white border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all text-sm"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-gray-600">Website</label>
                              <input 
                                type="text" 
                                placeholder="example.com"
                                className="w-full px-4 py-2.5 rounded-lg bg-white border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all text-sm"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-gray-600">Telegram</label>
                              <input 
                                type="text" 
                                placeholder="@username"
                                className="w-full px-4 py-2.5 rounded-lg bg-white border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all text-sm"
                              />
                            </div>
                          </div>
                        </div>

                        {/* About the User */}
                        <div>
                          <h3 className="text-sm font-bold text-gray-900 mb-4">About the User</h3>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-600">Biographical Info</label>
                            <textarea 
                              rows={4}
                              placeholder="Write a little bit about yourself..."
                              className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all text-sm resize-y"
                            ></textarea>
                          </div>
                        </div>

                        {/* Save Notifications */}
                        <AnimatePresence>
                          {saveMessage && (
                            <motion.div 
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-4"
                            >
                              <div className={`p-4 rounded-xl flex items-center gap-2 text-sm font-bold ${
                                saveMessage.type === "success" 
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                                  : "bg-red-50 text-red-700 border border-red-200"
                              }`}>
                                {saveMessage.type === "success" ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                                {saveMessage.text}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div className="flex justify-end pt-4">
                          <button 
                            type="submit" 
                            disabled={isSaving} 
                            className="px-8 py-3 bg-[#3861fb] hover:bg-blue-700 text-white font-bold rounded-lg transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-sm text-sm"
                          >
                            {isSaving ? "Saving..." : "Change Password"}
                          </button>
                        </div>
                      </div>
                    </form>
                  </motion.div>
"""
    
    new_content = content[:start_idx] + new_account_content + content[end_idx:]
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(new_content)
    print("Updated ProfilePage account tab successfully.")
