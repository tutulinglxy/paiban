import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  BookOpen,
  AlertTriangle,
  ShieldCheck,
  FileText,
  Gavel,
  ChevronRight,
  Clock,
  Tag,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { type IKnowledge } from '@/data/knowledge';
import { useKnowledgeStore } from '@/hooks/use-knowledge-store';

const categoryLabels: Record<string, string> = {
  fraud: '反诈宣传',
  safety: '铁路出行安全',
  emergency: '应急处置',
  regulation: '规章制度',
};

const categoryColors: Record<string, string> = {
  fraud: 'bg-rose-50 text-rose-700 border-rose-200',
  safety: 'bg-amber-50 text-amber-700 border-amber-200',
  emergency: 'bg-orange-50 text-orange-700 border-orange-200',
  regulation: 'bg-blue-50 text-blue-700 border-blue-200',
};

export default function MemberKnowledgePage() {
  const { knowledges } = useKnowledgeStore();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedKnowledge, setSelectedKnowledge] = useState<IKnowledge | null>(null);

  const categories = [
    { key: 'all', label: '全部知识', icon: BookOpen, count: knowledges.length },
    { key: 'fraud', label: '反诈宣传', icon: ShieldCheck, count: knowledges.filter((k) => k.category === 'fraud').length },
    { key: 'safety', label: '铁路出行安全', icon: AlertTriangle, count: knowledges.filter((k) => k.category === 'safety').length },
    { key: 'emergency', label: '应急处置', icon: FileText, count: knowledges.filter((k) => k.category === 'emergency').length },
    { key: 'regulation', label: '规章制度', icon: Gavel, count: knowledges.filter((k) => k.category === 'regulation').length },
  ] as const;

  const filteredKnowledges = useMemo(() => {
    return knowledges.filter((k) => {
      const matchCategory = activeCategory === 'all' || k.category === activeCategory;
      const matchKeyword =
        !searchKeyword ||
        k.title.includes(searchKeyword) ||
        k.summary.includes(searchKeyword) ||
        k.content.includes(searchKeyword);
      return matchCategory && matchKeyword;
    });
  }, [knowledges, activeCategory, searchKeyword]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-foreground mb-1">安全知识库</h1>
        <p className="text-sm text-muted-foreground">
          涵盖反诈宣传、铁路出行安全、应急处置、规章制度四大类安全知识
        </p>
      </motion.div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left Sidebar - Categories */}
        <motion.aside
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="w-full lg:w-56 shrink-0"
        >
          <Card className="border-border/60 sticky top-20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <BookOpen className="size-4 text-primary" />
                知识分类
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-1">
                {categories.map((cat) => {
                  const Icon = cat.icon;
                  const isActive = activeCategory === cat.key;
                  return (
                    <button
                      key={cat.key}
                      onClick={() => setActiveCategory(cat.key)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-all ${
                        isActive
                          ? 'bg-primary text-primary-foreground font-medium shadow-sm'
                          : 'text-foreground hover:bg-muted'
                      }`}
                    >
                      <Icon className="size-4 shrink-0" />
                      <span className="flex-1 text-left">{cat.label}</span>
                      <span
                        className={`text-xs px-1.5 py-0.5 rounded-md ${
                          isActive ? 'bg-white/20 text-white' : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {cat.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.aside>

        {/* Right Content - Knowledge List */}
        <div className="flex-1 min-w-0">
          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="mb-4"
          >
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="搜索知识标题、内容关键词..."
                className="w-full h-11 pl-10 pr-10 rounded-xl border border-input bg-card text-sm outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring/50 transition-all shadow-sm"
              />
              {searchKeyword && (
                <button
                  onClick={() => setSearchKeyword('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-muted transition-colors"
                >
                  <X className="size-4 text-muted-foreground" />
                </button>
              )}
            </div>
          </motion.div>

          {/* Results Count */}
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-muted-foreground">
              共找到 <span className="font-semibold text-foreground">{filteredKnowledges.length}</span> 条知识
            </p>
          </div>

          {/* Knowledge List */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory + searchKeyword + knowledges.length}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-3"
            >
              {filteredKnowledges.length === 0 ? (
                <Card className="border-border/60">
                  <CardContent className="py-16 text-center">
                    <div className="size-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                      <Search className="size-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground mb-2">未找到相关知识</p>
                    <p className="text-xs text-muted-foreground/70">请尝试其他关键词或分类</p>
                  </CardContent>
                </Card>
              ) : (
                filteredKnowledges.map((k, idx) => (
                  <motion.div
                    key={k.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: idx * 0.04 }}
                    whileHover={{ y: -2 }}
                  >
                    <Card
                      className="border-border/60 hover:border-primary/30 hover:shadow-md transition-all cursor-pointer group"
                      onClick={() => setSelectedKnowledge(k)}
                    >
                      <CardContent className="p-5">
                        <div className="flex items-start gap-4">
                          <div className="p-2.5 rounded-lg bg-primary/10 shrink-0 group-hover:bg-primary/15 transition-colors">
                            <BookOpen className="size-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1.5">
                              <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                                {k.title}
                              </h3>
                              <Badge
                                variant="outline"
                                className={`text-[10px] h-5 shrink-0 border ${categoryColors[k.category]}`}
                              >
                                {categoryLabels[k.category]}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{k.summary}</p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="size-3" />
                                {k.publishDate}
                              </span>
                              <span className="flex items-center gap-1">
                                <Tag className="size-3" />
                                {k.category === 'fraud' && '防范诈骗'}
                                {k.category === 'safety' && '出行安全'}
                                {k.category === 'emergency' && '应急处理'}
                                {k.category === 'regulation' && '法规条例'}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="size-5 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0 mt-1" />
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selectedKnowledge} onOpenChange={(open) => !open && setSelectedKnowledge(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] p-0 overflow-hidden">
          {selectedKnowledge && (
            <>
              <DialogHeader className="px-6 py-5 border-b border-border/60">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline" className={`text-xs border ${categoryColors[selectedKnowledge.category]}`}>
                    {categoryLabels[selectedKnowledge.category]}
                  </Badge>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="size-3" />
                    {selectedKnowledge.publishDate} 发布
                  </span>
                </div>
                <DialogTitle className="text-xl font-bold">{selectedKnowledge.title}</DialogTitle>
                <DialogDescription className="text-sm text-muted-foreground mt-1">
                  {selectedKnowledge.summary}
                </DialogDescription>
              </DialogHeader>
              <ScrollArea className="max-h-[60vh]">
                <div className="px-6 py-5 space-y-6">
                  {/* Content */}
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                      <span className="size-1 rounded-full bg-primary" />
                      知识详情
                    </h4>
                    <p className="text-sm text-foreground/80 leading-relaxed">{selectedKnowledge.content}</p>
                  </div>

                  {/* Notes */}
                  {selectedKnowledge.notes && (
                    <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
                      <h4 className="text-sm font-semibold text-amber-800 mb-2 flex items-center gap-2">
                        <AlertTriangle className="size-4" />
                        注意事项
                      </h4>
                      <p className="text-sm text-amber-700 leading-relaxed">{selectedKnowledge.notes}</p>
                    </div>
                  )}

                  {/* Procedure */}
                  {(selectedKnowledge.procedure || selectedKnowledge.procedureItems) && (
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                        <span className="size-1 rounded-full bg-primary" />
                        操作规范
                      </h4>
                      {selectedKnowledge.procedureMode === 'list' && selectedKnowledge.procedureItems && (
                        <div className="space-y-2">
                          {selectedKnowledge.procedureItems.filter((item) => item.trim()).map((item, idx) => (
                            <div key={idx} className="flex items-start gap-3">
                              <div className="size-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                                {idx + 1}
                              </div>
                              <p className="text-sm text-foreground/80 leading-relaxed pt-0.5">{item}</p>
                            </div>
                          ))}
                        </div>
                      )}
                      {(selectedKnowledge.procedureMode === 'text' || !selectedKnowledge.procedureMode) && selectedKnowledge.procedure && (
                        <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{selectedKnowledge.procedure}</p>
                      )}
                      {selectedKnowledge.procedureMode === 'list' && !selectedKnowledge.procedureItems && selectedKnowledge.procedure && (
                        <div className="space-y-2">
                          {selectedKnowledge.procedure.split('；').map((step, idx) => (
                            <div key={idx} className="flex items-start gap-3">
                              <div className="size-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                                {idx + 1}
                              </div>
                              <p className="text-sm text-foreground/80 leading-relaxed pt-0.5">{step.replace(/^\d+\.\s*/, '')}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </ScrollArea>
              <div className="px-6 py-4 border-t border-border/60 flex justify-end gap-2">
                <DialogClose asChild>
                  <Button variant="outline">关闭</Button>
                </DialogClose>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
