import re

filepath = r"d:\E-commerce\Ecommerce_Frontend\src\app\profile\page.tsx"
with open(filepath, "r", encoding="utf-8") as f:
    content = f.read()

# Using regex to match from {activeTab === 'account' && ( down to </AnimatePresence>
pattern = re.compile(r"              \{activeTab === 'account' && \([\s\S]*?              \)\}", re.MULTILINE)

match = pattern.search(content)

if not match:
    print("Could not find the account tab block.")
    exit(1)

new_content = """              {activeTab === 'account' && (
                  <motion.div 
                    key="account"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="bg-[#f9fafb] min-h-screen"
                  >
                    <div className="p-8 pb-4 flex justify-between items-center border-b border-gray-100 bg-white shadow-sm mb-6">
                      <div className="flex items-center gap-10">
                        <h2 className="text-xl font-bold text-gray-900 ml-4">Users</h2>
                        <div className="flex gap-2">
                          <button className="px-4 py-1.5 text-sm font-semibold border border-gray-200 rounded-lg text-black bg-white shadow-sm">All Users</button>
                          <button className="px-4 py-1.5 text-sm font-medium text-gray-500 hover:text-black hover:bg-gray-50 rounded-lg transition-colors">Settings</button>
                        </div>
                      </div>
                      <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 shadow-sm transition-colors mr-4">
                        + Add New User
                      </button>
                    </div>

                    <form onSubmit={handleSaveAccount} className="flex flex-col lg:flex-row px-8 gap-8 bg-[#f9fafb]">
                      
                      {/* Left Column: Account Management */}
                      <div className="w-full lg:w-[320px] shrink-0 flex flex-col gap-6">
                        <div>
                          <h3 className="text-sm font-bold text-gray-900 mb-4 ml-1">Account Managment</h3>
                          
                          {/* Profile Photo Area */}
                          <div className="bg-[#FAF8F5] rounded-xl p-4 flex flex-col items-center justify-center mb-4 relative shadow-sm border border-gray-100">
                            <div className="relative w-full aspect-[4/3] mb-4 rounded-xl overflow-hidden bg-gray-200">
                              <img 
                                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(formData.firstName || "User")}&background=random&size=400`}
                                alt="Profile"
                                className="w-full h-full object-cover"
                              />
                              <button type="button" className="absolute top-4 right-4 bg-black/20 hover:bg-black/40 backdrop-blur-md p-2 rounded-full transition-colors text-white">
                                <XCircle size={20} />
                              </button>
                            </div>
                            <button type="button" className="w-full py-3 bg-white border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors shadow-sm">
                              Upload Photo
                            </button>
                          </div>
                        </div>

                        {/* Password Section */}
                        <div className="space-y-5">
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-600 ml-1">Old Password</label>
                            <input 
                              type="password" 
                              placeholder="********"
                              value={formData.currentPassword}
                              onChange={e => setFormData({...formData, currentPassword: e.target.value})}
                              className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm text-gray-900 placeholder-gray-400 shadow-sm"
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-600 ml-1">New Password</label>
                            <input 
                              type="password" 
                              placeholder="********"
                              value={formData.newPassword}
                              onChange={e => setFormData({...formData, newPassword: e.target.value})}
                              className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm text-gray-900 placeholder-gray-400 shadow-sm"
                            />
                          </div>

                          <button 
                            type="submit"
                            disabled={isSaving}
                            className="w-full py-3 bg-white border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors shadow-sm mt-2"
                          >
                            {isSaving ? "Saving..." : "Change Password"}
                          </button>
                        </div>
                      </div>

                      {/* Right Column: Profile Info */}
                      <div className="w-full flex-grow flex flex-col gap-10 lg:pl-10 lg:border-l lg:border-gray-200/60 pb-12">
                        
                        {/* Profile Information */}
                        <div>
                          <h3 className="text-sm font-bold text-gray-900 mb-5">Profile Information</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-gray-600">Username</label>
                              <input 
                                type="text" 
                                value={formData.email.split("@")[0]}
                                disabled
                                className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 text-sm text-gray-500 cursor-not-allowed shadow-sm"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-gray-600">First Name</label>
                              <input 
                                type="text" 
                                value={formData.firstName}
                                onChange={e => setFormData({...formData, firstName: e.target.value})}
                                className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm text-gray-900 shadow-sm"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-gray-600">Nickname</label>
                              <input 
                                type="text" 
                                value={formData.displayName || formData.firstName}
                                onChange={e => setFormData({...formData, displayName: e.target.value})}
                                className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm text-gray-900 shadow-sm"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-gray-600">Role</label>
                              <select disabled className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 text-sm text-gray-500 cursor-not-allowed appearance-none bg-no-repeat bg-[right_1rem_center] bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%239CA3AF%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] shadow-sm">
                                <option>Subscriber</option>
                                <option>Customer</option>
                              </select>
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-gray-600">Last Name</label>
                              <input 
                                type="text" 
                                value={formData.lastName}
                                onChange={e => setFormData({...formData, lastName: e.target.value})}
                                className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm text-gray-900 shadow-sm"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-gray-600">Display Name Publicly as</label>
                              <input 
                                type="text" 
                                value={formData.displayName || formData.firstName}
                                disabled
                                className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 text-sm text-gray-500 cursor-not-allowed shadow-sm"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Contact Info */}
                        <div>
                          <h3 className="text-sm font-bold text-gray-900 mb-5">Contact Info</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-gray-600">Email (required)</label>
                              <input 
                                type="email" 
                                value={formData.email}
                                disabled
                                className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 text-sm text-gray-500 cursor-not-allowed shadow-sm"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-gray-600">WhatsApp</label>
                              <input 
                                type="text" 
                                value={formData.phoneNumber}
                                onChange={e => setFormData({...formData, phoneNumber: e.target.value})}
                                placeholder="@username or number"
                                className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm text-gray-900 placeholder-gray-400 shadow-sm"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-gray-600">Website</label>
                              <input 
                                type="text" 
                                placeholder="example.com"
                                className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm text-gray-900 placeholder-gray-400 shadow-sm"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-gray-600">Telegram</label>
                              <input 
                                type="text" 
                                placeholder="@username"
                                className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm text-gray-900 placeholder-gray-400 shadow-sm"
                              />
                            </div>
                          </div>
                        </div>

                        {/* About the User */}
                        <div>
                          <h3 className="text-sm font-bold text-gray-900 mb-5">About the User</h3>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-600">Biographical Info</label>
                            <textarea 
                              rows={5}
                              placeholder="Write a little bit about yourself..."
                              className="w-full px-4 py-4 rounded-lg bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm text-gray-900 resize-y placeholder-gray-400 shadow-sm"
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
                                  ? "bg-green-50 text-green-700 border border-green-200" 
                                  : "bg-red-50 text-red-700 border border-red-200"
                              }`}>
                                {saveMessage.type === "success" ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                                {saveMessage.text}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div className="flex justify-end pt-6">
                          <button 
                            type="submit" 
                            disabled={isSaving} 
                            className="w-full md:w-auto px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-sm text-sm"
                          >
                            {isSaving ? "Saving..." : "Save Profile Information"}
                          </button>
                        </div>
                      </div>
                    </form>
                  </motion.div>
                )}"""

res = content[:match.start()] + new_content + content[match.end():]

with open(filepath, "w", encoding="utf-8") as f:
    f.write(res)
print("Updated ProfilePage account tab successfully with regex.")
