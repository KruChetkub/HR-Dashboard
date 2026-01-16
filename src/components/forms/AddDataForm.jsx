import React, { useState } from 'react';
import { 
  PlusCircle, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  BookOpen, 
  Users, 
  Save 
} from 'lucide-react';

const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbw12bZzQ0WGw3Fa340zXoI360iMoiz_QGDPwgNKm4PQoP5JhTnT1jdRs7e8-xFVEtBuvw/exec'; 

const AddDataForm = ({ onCancel, onSuccess }) => {
    const [formData, setFormData] = useState({
        no: '',
        name: '',
        position: '',
        group: 'บริหารทั่วไป',
        course: '',
        meeting: '',
        budget: '0',
        duration: '',
        year: new Date().getFullYear() + 543
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState(null); // 'success', 'error'

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitStatus(null);

        if (!GOOGLE_SCRIPT_URL) {
            setSubmitStatus('error');
            setIsSubmitting(false);
            alert("กรุณาใส่ GOOGLE_SCRIPT_URL ในโค้ดก่อนใช้งาน");
            return;
        }

        try {
            await fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors', 
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            // Assume success if no network error (due to no-cors limitation)
            setSubmitStatus('success');
            setTimeout(() => {
                onSuccess();
                setFormData({ ...formData, name: '', course: '', meeting: '' }); // Reset partial
            }, 2000);

        } catch (error) {
            console.error("Error submitting form:", error);
            setSubmitStatus('error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                            <PlusCircle className="text-blue-600" /> บันทึกข้อมูลใหม่
                        </h2>
                        <p className="text-sm text-slate-500 mt-1">กรอกรายละเอียดเพื่อบันทึกลงฐานข้อมูล</p>
                    </div>
                </div>

                {submitStatus === 'success' ? (
                    <div className="p-12 text-center">
                        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle2 size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800">บันทึกข้อมูลสำเร็จ!</h3>
                        <p className="text-slate-500 mt-2">ระบบกำลังนำคุณกลับไปหน้าหลัก...</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="p-8 space-y-6">
                        {/* Row 1 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">ปีงบประมาณ <span className="text-red-500">*</span></label>
                                <input required type="text" name="year" value={formData.year} onChange={handleChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">ลำดับที่ (No.)</label>
                                <input type="text" name="no" value={formData.no} onChange={handleChange} placeholder="ระบุเลขลำดับ (ถ้ามี)" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                            </div>
                        </div>

                        {/* Row 2 */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700">ชื่อ-นามสกุล <span className="text-red-500">*</span></label>
                            <input required type="text" name="name" value={formData.name} onChange={handleChange} placeholder="เช่น นายสมชาย ใจดี" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                        </div>

                        {/* Row 3 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">ตำแหน่ง</label>
                                <input type="text" name="position" value={formData.position} onChange={handleChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">กลุ่มงาน <span className="text-red-500">*</span></label>
                                <select name="group" value={formData.group} onChange={handleChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none">
                                    <option value="ผู้บริหาร">ผู้บริหาร</option>
                                    <option value="บริหารทั่วไป">บริหารทั่วไป</option>
                                    <option value="พัฒนาและบริหารยุทธศาสตร์">พัฒนาและบริหารยุทธศาสตร์</option>
                                    <option value="งบประมาณ">งบประมาณ</option>
                                    <option value="แผนปฏิบัติราชการ">แผนปฏิบัติราชการ</option>
                                    <option value="ติดตามและประเมินผล">ติดตามและประเมินผล</option>
                                    <option value="ยุทธศาสตร์และพัฒนาองค์กร">ยุทธศาสตร์และพัฒนาองค์กร</option>
                                    <option value="กลุ่มพัฒนาเครือข่ายและประสานงานพิเศษ">กลุ่มพัฒนาเครือข่ายและประสานงานพิเศษ</option>
                                </select>
                            </div>
                        </div>

                        {/* Row 4 - Type selection */}
                        <div className="space-y-4 pt-4 border-t border-slate-100">
                            <p className="text-sm font-medium text-slate-700">ประเภทกิจกรรม (กรอกอย่างใดอย่างหนึ่ง)</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs text-slate-500">หลักสูตรอบรม</label>
                                    <div className="relative">
                                        <BookOpen className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
                                        <input type="text" name="course" value={formData.course} onChange={handleChange} placeholder="ระบุชื่อหลักสูตร" className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs text-slate-500">การประชุม/ดูงาน</label>
                                    <div className="relative">
                                        <Users className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
                                        <input type="text" name="meeting" value={formData.meeting} onChange={handleChange} placeholder="ระบุหัวข้อประชุม" className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Row 5 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">งบประมาณ (บาท)</label>
                                <input type="number" name="budget" value={formData.budget} onChange={handleChange} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">ระยะเวลา (วัน/ชั่วโมง)</label>
                                <input type="text" name="duration" value={formData.duration} onChange={handleChange} placeholder="เช่น 2 วัน" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                            </div>
                        </div>

                        {/* Error Message */}
                        {submitStatus === 'error' && (
                            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center gap-2">
                                <XCircle size={16} />
                                <span>เกิดข้อผิดพลาดในการส่งข้อมูล หรือยังไม่ได้ตั้งค่า Script URL</span>
                            </div>
                        )}

                        {/* Buttons */}
                        <div className="flex gap-3 pt-4">
                            <button
                                type="button"
                                onClick={onCancel}
                                disabled={isSubmitting}
                                className="flex-1 px-4 py-3 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 font-medium transition-colors disabled:opacity-50"
                            >
                                ยกเลิก
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-md shadow-blue-200 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                                {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default AddDataForm;
