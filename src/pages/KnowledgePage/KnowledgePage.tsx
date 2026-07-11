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
  Plus,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { type IKnowledge } from '@/data/knowledge';
import { useKnowledgeStore } from '@/hooks/use-knowledge-store';

const categoryOptions = [
  { key: 'fraud', label: '反诈宣传' },
  { key: 'safety', label: '铁路出行安全' },
  { key: 'emergency', label: '紧急应急处理' },
  { key: 'regulation', label: '规章制度' },
] as const;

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

export default function KnowledgePage() {
  const { knowledges, addKnowledge, updateKnowledge, deleteKnowledge } = useKnowledgeStore();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedKnowledge, setSelectedKnowledge] = useState<IKnowledge | null>(null);

  const [dialogMode, setDialogMode] = useState<'add' | 'edit' | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [formCategory, setFormCategory] = useState<string>('');
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [procedureMode, setProcedureMode] = useState<'list' | 'text'>('list');
  const [procedureItems, setProcedureItems] = useState<string[]>(['', '', '', '', '']);
  const [procedureText, setProcedureText] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

  const handlePublish = () => {
    if (!formCategory) {
      toast.error('请选择知识分类');
      return;
    }
    if (!formTitle.trim()) {
      toast.error('请输入知识标题');
      return;
    }
    if (!formContent.trim()) {
      toast.error('请输入详情内容');
      return;
    }
    setSubmitting(true);
    if (dialogMode === 'edit' && editingId) {
      const updated = updateKnowledge(editingId, {
        category: formCategory,
        title: formTitle,
        content: formContent,
        notes: formNotes,
        procedure: procedureMode === 'text' ? procedureText : undefined,
        procedureMode,
        procedureItems: procedureMode === 'list' ? procedureItems : undefined,
      });
      setSubmitting(false);
      setDialogMode(null);
      setEditingId(null);
      setDeleteConfirm(false);
      toast.success('知识更新成功', { description: `《${updated?.title}》已更新` });
    } else {
      const next = addKnowledge({
        category: formCategory,
        title: formTitle,
        content: formContent,
        notes: formNotes,
        procedure: procedureMode === 'text' ? procedureText : undefined,
        procedureMode,
        procedureItems: procedureMode === 'list' ? procedureItems : undefined,
      });
      setSubmitting(false);
      setDialogMode(null);
      toast.success('知识发布成功', { description: `《${next.title}》已加入知识库` });
    }
  };

  const resetForm = () => {
    setFormCategory('');
    setFormTitle('');
    setFormContent('');
    setFormNotes('');
    setProcedureMode('list');
    setProcedureItems(['', '', '', '', '']);
    setProcedureText('');
    setDeleteConfirm(false);
  };

  const handleOpenAdd = () => {
    resetForm();
    setEditingId(null);
    setDialogMode('add');
  };

  const handleOpenEdit = (k: IKnowledge) => {
    setSelectedKnowledge(null);
    setEditingId(k.id);
    setFormCategory(k.category);
    setFormTitle(k.title);
    setFormContent(k.content);
    setFormNotes(k.notes ?? '');
    setProcedureMode(k.procedureMode ?? 'list');
    if (k.procedureMode === 'text' || (!k.procedureMode && k.procedure)) {
      setProcedureText(k.procedure ?? '');
      setProcedureItems(['', '', '', '', '']);
    } else if (k.procedureItems && k.procedureItems.length > 0) {
      const items = [...k.procedureItems];
      while (items.length < 5) items.push('');
      setProcedureItems(items);
      setProcedureText('');
    } else if (!k.procedureMode && k.procedure) {
      // 旧数据：分号分隔，转为列表模式
      const items = k.procedure.split('；').map((s) => s.replace(/^\d+\.\s*/, ''));
      while (items.length < 5) items.push('');
      setProcedureItems(items);
      setProcedureText('');
    } else {
      setProcedureItems(['', '', '', '', '']);
      setProcedureText('');
    }
    setDeleteConfirm(false);
    setDialogMode('edit');
  };

  const handleDelete = () => {
    if (!editingId) return;
    if (!deleteConfirm) {
      setDeleteConfirm(true);
      return;
    }
    // 最低存量限制
    if (knowledges.length <= 1) {
      toast.error('无法删除', { description: '知识库至少需保留 1 条记录' });
      setDeleteConfirm(false);
      return;
    }
    const target = knowledges.find((k) => k.id === editingId);
    deleteKnowledge(editingId);
    setDialogMode(null);
    setEditingId(null);
    setDeleteConfirm(false);
    toast.success('已删除', { description: `《${target?.title}》已从知识库移除` });
  };

  const handleProcedureModeChange = (mode: 'list' | 'text') => {
    if (mode === 'list' && procedureMode === 'text') {
      const lines = procedureText.split('\n').filter((line) => line.trim());
      const items = [...lines.slice(0, 5)];
      while (items.length < 5) items.push('');
      setProcedureItems(items);
    } else if (mode === 'text' && procedureMode === 'list') {
      const text = procedureItems.filter((item) => item.trim()).join('\n');
      setProcedureText(text);
    }
    setProcedureMode(mode);
  };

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
                          <div className="flex items-center gap-1 shrink-0 mt-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenEdit(k);
                              }}
                              className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                              aria-label="编辑"
                            >
                              <Pencil className="size-4" />
                            </button>
                            <ChevronRight className="size-5 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                          </div>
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

      {/* 悬浮新增按钮 */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.3 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        onClick={handleOpenAdd}
        className="fixed bottom-8 right-8 z-40 size-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 flex items-center justify-center group"
        aria-label="新增安全知识"
      >
        <Plus className="size-6" />
        <span className="absolute right-16 whitespace-nowrap bg-foreground text-background text-xs px-2.5 py-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          新增安全知识
        </span>
      </motion.button>

      {/* 新增/编辑弹窗 */}
      <Dialog open={dialogMode !== null} onOpenChange={(open) => { if (!open) { setDialogMode(null); setEditingId(null); setDeleteConfirm(false); } }}>
        <DialogContent className="max-w-xl p-0 overflow-hidden h-[70vh] flex flex-col">
          <DialogHeader className="px-6 py-5 border-b border-border/60 shrink-0">
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              {dialogMode === 'edit' ? <Pencil className="size-5 text-primary" /> : <Plus className="size-5 text-primary" />}
              {dialogMode === 'edit' ? '编辑安全知识库内容' : '新增安全知识库内容'}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground mt-1">
              {dialogMode === 'edit' ? '修改知识内容或删除该条目，保存后实时同步。' : '填写知识分类、标题与详情内容，发布后实时同步到知识库列表与工作台。'}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto overflow-x-hidden">
            <div className="px-6 py-5 space-y-5">
              {/* 板块1：知识分类 */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  知识分类<span className="text-destructive ml-0.5">*</span>
                </label>
                <Select value={formCategory} onValueChange={setFormCategory}>
                  <SelectTrigger className="w-full h-11">
                    <SelectValue placeholder="请选择知识分类" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map((opt) => (
                      <SelectItem key={opt.key} value={opt.key}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 板块2：知识标题 */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  知识标题<span className="text-destructive ml-0.5">*</span>
                </label>
                <Input
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="请输入知识标题"
                  className="h-11"
                  maxLength={50}
                />
              </div>

              {/* 板块3：知识详情 */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  知识详情<span className="text-destructive ml-0.5">*</span>
                </label>
                <Textarea
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="请输入知识详情内容，支持换行分段"
                  className="h-28 resize-none leading-relaxed"
                  style={{ lineHeight: '1.8' }}
                />
              </div>

              {/* 板块4：注意事项 */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">
                  注意事项
                </label>
                <Textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="请输入需要特别注意的事项"
                  className="h-24 resize-none bg-amber-50/50 border-amber-200/50 leading-relaxed"
                  style={{ lineHeight: '1.8' }}
                />
              </div>

              {/* 板块5：操作规范 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-foreground">
                    操作规范
                  </label>
                  <Select value={procedureMode} onValueChange={(v) => handleProcedureModeChange(v as 'list' | 'text')}>
                    <SelectTrigger className="h-8 w-32 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="list">有序列表</SelectItem>
                      <SelectItem value="text">纯文本</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* 列表模式 */}
                {procedureMode === 'list' && (
                  <div className="space-y-2">
                    {procedureItems.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <span className="mt-2.5 w-6 h-6 flex items-center justify-center text-xs font-semibold text-primary bg-primary/10 rounded-md shrink-0">
                          {idx + 1}
                        </span>
                        <Textarea
                          value={item}
                          onChange={(e) => {
                            const newItems = [...procedureItems];
                            newItems[idx] = e.target.value;
                            setProcedureItems(newItems);
                          }}
                          placeholder={`请输入第${idx + 1}条内容`}
                          className="flex-1 h-16 resize-none leading-relaxed"
                          style={{ lineHeight: '1.8' }}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* 文本模式 */}
                {procedureMode === 'text' && (
                  <Textarea
                    value={procedureText}
                    onChange={(e) => setProcedureText(e.target.value)}
                    placeholder="请输入操作规范内容，支持自由换行分段"
                    className="h-36 resize-none leading-relaxed"
                    style={{ lineHeight: '1.8' }}
                  />
                )}
              </div>
            </div>
          </div>

          <div className="px-6 py-4 border-t border-border/60 flex items-center justify-between gap-2 bg-muted/30 shrink-0">
            {dialogMode === 'edit' ? (
              <Button
                variant={deleteConfirm ? 'destructive' : 'outline'}
                onClick={handleDelete}
                className={deleteConfirm ? '' : 'text-destructive hover:text-destructive hover:bg-destructive/5'}
              >
                <Trash2 className="size-4 mr-1" />
                {deleteConfirm ? '确认删除' : '删除'}
              </Button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <DialogClose asChild>
                <Button variant="outline">取消</Button>
              </DialogClose>
              <Button onClick={handlePublish} disabled={submitting}>
                {dialogMode === 'edit' ? '保存' : '发布'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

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
