import type { Metadata } from 'next'
import ForestFrame from '@/components/forest/ForestFrame'
import PageChrome from '@/components/forest/PageChrome'
import ContactSection from '@/components/contact/ContactSection'

export const metadata: Metadata = {
    title: 'Contact — 기획의 숲',
    alternates: { canonical: '/contact', types: { 'application/rss+xml': '/feed.xml' } },
    description: '기획, 협업, 사업 이야기 모두 환영합니다.',
}

export default function ContactPage() {
    return (
        <ForestFrame header={<PageChrome title="Contact" />}>
            <ContactSection />
        </ForestFrame>
    )
}
