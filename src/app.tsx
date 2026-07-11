import { Routes, Route } from "react-router-dom";
import { Layout } from "@/components/Layout";
import NotFoundPage from "@/pages/NotFoundPage/NotFoundPage";
import HomePage from "@/pages/HomePage/HomePage";
import KnowledgePage from "@/pages/KnowledgePage/KnowledgePage";
import SchedulePage from "@/pages/SchedulePage/SchedulePage";
import ApprovalPage from "@/pages/ApprovalPage/ApprovalPage";
import LoginPage from "@/pages/LoginPage/LoginPage";
import MemberHomePage from "@/pages/MemberPages/MemberHomePage";
import MemberKnowledgePage from "@/pages/MemberPages/MemberKnowledgePage";
import MemberSchedulePage from "@/pages/MemberPages/MemberSchedulePage";
import MemberApprovalPage from "@/pages/MemberPages/MemberApprovalPage";
import ProtectedRoute from "@/components/ProtectedRoute";
import RolePage from "@/components/RolePage";

export default function App() {
  return (
    <Routes>
      {/* 登录页 */}
      <Route path="/login" element={<LoginPage />} />

      {/* 受保护路由：根据角色渲染不同页面 */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route
            index
            element={
              <RolePage
                admin={<HomePage />}
                member={<MemberHomePage />}
              />
            }
          />
          <Route
            path="knowledge"
            element={
              <RolePage
                admin={<KnowledgePage />}
                member={<MemberKnowledgePage />}
              />
            }
          />
          <Route
            path="schedule"
            element={
              <RolePage
                admin={<SchedulePage />}
                member={<MemberSchedulePage />}
              />
            }
          />
          <Route
            path="approval"
            element={
              <RolePage
                admin={<ApprovalPage />}
                member={<MemberApprovalPage />}
              />
            }
          />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
