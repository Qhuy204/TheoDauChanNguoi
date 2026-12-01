import {SiteHeader, SiteFooter} from '../../components/site-header';
import {MuseumStaff} from '../../components/museum-staff';

export const metadata = {title:'Quản lý bảo tàng số · Trường Tiểu học Gia Lâm'};

export default function Page() {
  return <><SiteHeader/><MuseumStaff/><SiteFooter/></>;
}
