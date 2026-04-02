import { User, GraduationCap, Briefcase, Layout, Database, Trophy, Smile } from 'lucide-react';

export const SECTION_LABELS: Record<string, { label: string; icon: any }> = {
  basic_info: { label: "基本信息", icon: User },
  education: { label: "教育背景", icon: GraduationCap },
  work_experience: { label: "工作经历", icon: Briefcase },
  projects: { label: "项目经验", icon: Layout },
  skills: { label: "技能清单", icon: Database },
  certificates: { label: "证书荣誉", icon: Trophy },
  self_evaluation: { label: "自我评价", icon: Smile },
};
