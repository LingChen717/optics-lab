import { Link } from "react-router-dom";
import SectionCard from "../components/common/SectionCard";

export default function NotFoundPage() {
  return (
    <div className="page">
      <SectionCard title="页面不存在" subtitle="请返回首页继续浏览">
        <div className="btn-row">
          <Link className="btn primary" to="/">
            返回首页
          </Link>
        </div>
      </SectionCard>
    </div>
  );
}
